import {
  conflictException,
  errException,
  notfoundException,
} from "../../common/utils/response/error.response.js";
import { successRes } from "../../common/utils/response/success.response.js";
import { encrypt } from "../../common/utils/security/encrypt.security.js";
import {
  compareHash,
  generateHash,
} from "../../common/utils/security/hash.security.js";

import {
  create,
  deleteMany,
  findById,
  findOne,
  findOneAndUpdate,
} from "../../DB/DbService.js";
import { userModel } from "../../DB/models/user.model.js";
import jwt from "jsonwebtoken";

export const updateProfile = async (req, res, next) => {
  let { firstName, lastName, phone, gender } = req.body;
  if (phone) {
    phone = await encrypt(phone);
  }
  const user = await findOneAndUpdate({
    model: userModel,
    filter: { _id: req.user.id },
    update: { firstName, lastName, phone, gender },
  });

  if (!user) {
    return notfoundException({ msg: "user not found" });
  }
  return successRes({ res, msg: "done", data: user, key: "user" });
};

export const getProfile = async (req, res, next) => {
  return successRes({ res, data: req.user, key: "user" });
};
export const shareProfile = async (req, res, next) => {
  const { id } = req.params;

  const acc = await findById({
    model: userModel,
    id,
    select: "-password, -phone",
  });

  if (!acc) {
    return notfoundException({ msg: "account doesn't exist" });
  }

  return successRes({ res, msg: "done", data: acc, key: "user" });
};
export const updatePassword = async (req, res, next) => {
  let { oldPassword, newPassword } = req.body;
  if (!compareHash({ text: oldPassword, cipherText: req.user.password })) {
    throw conflictException({ msg: "invalid old password" });
  }

  const hashedPass = generateHash({ text: newPassword });
  req.user.password = hashedPass;
  req.user.changeCredentials = Date.now();
  await req.user.save();

  return successRes({ res, msg: "done" });
};
