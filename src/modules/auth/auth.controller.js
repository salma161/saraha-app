import { Router } from "express";
import {
  confirmOTP,
  forgetPassword,
  login,
  logout,
  resendOtp,
  resetPassword,
  rotateToken,
  signup,
  socialLogin,
} from "./auth.service.js";
import { validation } from "../../common/middleware/validation.mw.js";
import * as validators from "./auth.validation.js";
import { authentication } from "../../common/middleware/authentication.mw.js";
import { localFileUpload } from "../../common/utils/multer/local.multer.js";
import { fileTypes } from "../../common/utils/multer/validation.multer.js";

export const authRouter = Router();

authRouter.post(
  "/signup",
  localFileUpload({ customPath: "users", validation: fileTypes.image }).fields([
    { name: "profilePic", maxCount: 1 },
    { name: "coverPics", maxCount: 2 },
  ]),
  validation(validators.signup),
  signup,
);
authRouter.post("/signup/gmail", socialLogin);

authRouter.post("/login", validation(validators.login), login);
authRouter.get("/rotate-token", rotateToken);
authRouter.patch(
  "/confirm-email",
  validation(validators.confirmOtpSchema),
  confirmOTP,
);
authRouter.post("/resend-otp", validation(validators.emailSchema), resendOtp);
authRouter.post("/logout", authentication, logout);
authRouter.post(
  "/forget-password",
  validation(validators.emailSchema),
  forgetPassword,
);
authRouter.post(
  "/reset-password",
  validation(validators.resetPassSchema),
  resetPassword,
);
