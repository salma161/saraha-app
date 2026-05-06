import { CLIENT_ID, REFRESH_JWT_SECRET } from "../../../config/config.service.js";
import { providerEnums } from "../../common/enums/user.enums.js";
import { eventEmitter } from "../../common/utils/email/email.events.js";
import { emailTemp } from "../../common/utils/email/email.temp.js";
import { generateOTP, sendEmail } from "../../common/utils/email/sendEmail.js";
import {
  conflictException,
  notfoundException,
} from "../../common/utils/response/error.response.js";
import { successRes } from "../../common/utils/response/success.response.js";
import { encrypt } from "../../common/utils/security/encrypt.security.js";
import {
  compareHash,
  generateHash,
} from "../../common/utils/security/hash.security.js";
import {
  createLoginCredentials,
  verifyToken,
} from "../../common/utils/security/token.security.js";
import {
  create,
  findById,
  findOne,
  findOneAndUpdate,
  updateOne,
} from "../../DB/DbService.js";
import { userModel } from "../../DB/models/user.model.js";
import { OAuth2Client } from "google-auth-library";
import {
  blockedOtpKey,
  deleteKey,
  get,
  getKey,
  increment,
  keys,
  maxOtpKey,
  otpKey,
  revokedKey,
  set,
  ttl,
} from "../../DB/redis/service.redis.js";

const sendEmailOtp = async (email) => {
  const blocked = await ttl(blockedOtpKey(email));
  if (blocked > 0) {
    throw conflictException({
      msg: `you are blocked, please try again after ${blocked} seconds`,
    });
  }

  const ttlTime = await ttl(otpKey(email));

  if (ttlTime > 0) {
    throw conflictException({
      msg: `please wait ${ttlTime} seconds before resend otp`,
    });
  }
  const maxKey = await get(maxOtpKey(email));
  if (maxKey > 3) {
    await set({ key: blockedOtpKey(email), value: 1, ttl: 60 * 5 });
    throw conflictException({
      msg: "you have reached the maximum number of resend attempts, please try again later",
    });
  }
  const otp = await generateOTP();
  eventEmitter.emit("confirmEmail", async () => {
    await sendEmail({
      to: email,
      subject: "welcome to saraha app",
      html: await emailTemp(otp),
    });
  });

  await set({
    key: otpKey(email),
    value: await generateHash({ text: `${otp}` }),
    ttl: 60 * 2,
  });
  await increment(maxOtpKey(email));
};

export const signup = async (req, res, next) => {
  const { userName, email, password, cPassword, age, gender, phone } = req.body;
  const checkEmail = await findOne({ model: userModel, filter: { email } });

  if (checkEmail) {
    throw conflictException({ msg: "email already exists" });
  }
  const hashPass = await generateHash({ text: password });
  const encryptPhone = await encrypt(phone);

  let pathsArr = [];
  for (const file of req.files.coverPics) {
    pathsArr.push(file.path);
  }

  const user = await create({
    model: userModel,
    data: {
      userName,
      email,
      phone: encryptPhone,
      password: hashPass,
      gender,
      age,
      profilePic: req.files.profilePic[0].path,
      coverPics: pathsArr,
    },
  });

  const otp = await generateOTP();

  eventEmitter.emit("confirmEmail", async () => {
    await sendEmail({
      to: email,
      subject: "welcome to saraha app",
      html: await emailTemp(otp),
    });
  });
  const key = otpKey(user.email);
  await set({
    key,
    value: await generateHash({ text: `${otp}` }),
    ttl: 60 * 2,
  });
  await set({ key: maxOtpKey(user.email), value: 1, ttl: 60 * 2 });

  return successRes({ res, msg: "done signup", status: 201 });
};

export const socialLogin = async (req, res, next) => {
  const { idToken } = req.body;

  const client = new OAuth2Client();

  const ticket = await client.verifyIdToken({
    idToken,
    audience: CLIENT_ID,
  });
  const payload = ticket.getPayload();
  const { email, name, email_verified, picture } = payload;

  let user = await findOne({ model: userModel, filter: { email } });

  if (!user) {
    user = await create({
      model: userModel,
      data: {
        email,
        userName: name,
        profilePic: picture,
        provider: providerEnums.google,
        confirmed: email_verified,
      },
    });
  }
  if (user.provider == providerEnums.system) {
    throw conflictException({
      msg: "email already exists, please login with system",
    });
  }
  const data = await createLoginCredentials(user);

  return successRes({ res, msg: "done", data, key: "credentials" });
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;
  const user = await findOne({ model: userModel, filter: { email } });
  if (!user) {
    throw notfoundException({ msg: "please signup first" });
  }
  if (user.provider != providerEnums.system) {
    throw conflictException({
      msg: "email already exists, please login with google",
    });
  }
  if (!user.confirmed) {
    throw conflictException({
      msg: "please confirm your email first",
    });
  }
  const comparePass = await compareHash({
    text: password,
    cipherText: user.password,
  });
  if (!comparePass) {
    throw notfoundException({ msg: "invalid credentials" });
  }

  const data = await createLoginCredentials(user);

  return successRes({ res, msg: "done", data, key: "credentials" });
};

export const rotateToken = async (req, res, next) => {
  const { authorization } = req.headers;
  if (!authorization) {
    throw notfoundException({ msg: "token doesn't exist" });
  }
  const decoded = await verifyToken({
    token: authorization,
    secret: REFRESH_JWT_SECRET,
  });

  if (!decoded) {
    throw notfoundException({ msg: "invalid token" });
  }

  const user = await findById({
    model: userModel,
    id: decoded.id,
  });

  if (!user) {
    throw notfoundException({ msg: "user doesn't exist" });
  }

  const data = await createLoginCredentials(user);

  return successRes({ res, msg: "done", data, key: "credentials" });
};

export const confirmOTP = async (req, res, next) => {
  const { email, otp } = req.body;
  const key = otpKey(email);
  const cachedOTP = await get(key);
  if (!cachedOTP) {
    throw notfoundException({ msg: "otp expired" });
  }
  if (!(await compareHash({ text: otp, cipherText: cachedOTP }))) {
    throw notfoundException({ msg: "invalid otp" });
  }
  const user = await findOneAndUpdate({
    model: userModel,
    filter: {
      email,
      confirmed: { $exists: false },
      provider: providerEnums.system,
    },
    update: { confirmed: true },
  });
  if (!user) {
    throw notfoundException({ msg: "user doesn't exist" });
  }

  await deleteKey(key);
  return successRes({ res, msg: "email confirmed" });
};

export const resendOtp = async (req, res, next) => {
  const { email } = req.body;
  const key = otpKey(email);

  const user = await findOne({
    model: userModel,
    filter: {
      email,
      confirmed: { $exists: false },
      provider: providerEnums.system,
    },
  });
  if (!user) {
    throw notfoundException({ msg: "user doesn't exist or already confirmed" });
  }

  await sendEmailOtp(email);

  return successRes({ res, msg: "otp sent to email" });
};

export const logout = async (req, res, next) => {
  const { flag } = req.query;

  if (flag == "all") {
    req.user.changeCredentials = Date.now();
    req.user.save();
    await deleteKey(await keys(getKey(req.user.id)));
  } else {
    await set({
      key: revokedKey({ userId: req.user.id, jti: req.decoded.jti }),
      value: 1,
      ttl: req.decoded.exp - Math.floor(Date.now() / 1000),
    });
  }
  return successRes({ res, msg: "done" });
};

export const forgetPassword = async (req, res, next) => {
  const { email } = req.body;
  const user = await findOne({
    model: userModel,
    filter: { email, confirmed: { $exists: true } },
    provider: providerEnums.system,
  });
  if (!user) {
    throw notfoundException({ msg: "please signup first" });
  }
  await sendEmailOtp(email);
  successRes({ res, msg: "otp sent to email" });
};

export const resetPassword = async (req, res, next) => {
  const { email, otp, newPassword } = req.body;
  const optValue = await get(otpKey(email));
  if (!optValue) {
    throw notfoundException({ msg: "otp expired" });
  }

  if (!compareHash({ text: otp, cipherText: optValue })) {
    throw notfoundException({ msg: "invalid otp" });
  }
  const user = await findOneAndUpdate({
    model: userModel,
    filter: { email },
    update: {
      password: await generateHash({ text: newPassword }),
      changeCredentials: Date.now(),
    },
  });
  if (!user) {
    throw notfoundException({ msg: "user doesn't exist" });
  }
  await deleteKey(otpKey(email));
  return successRes({ res, msg: "password reset successfully" });
};
