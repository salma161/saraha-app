import { Router } from "express";
import * as u from "./user.service.js";
import { authentication } from "../../common/middleware/authentication.mw.js";
import { localFileUpload } from "../../common/utils/multer/local.multer.js";
import { validation } from "../../common/middleware/validation.mw.js";
import {
  shareProfileSchema,
  updatePassSchema,
  updateProfileSchema,
} from "./user.validation.js";

export const userRouter = Router();

userRouter.patch(
  "/updateProfile",
  authentication,
  validation(updateProfileSchema),
  u.updateProfile,
);

userRouter.get("/profile", authentication, u.getProfile);
userRouter.get(
  "/shareProfile/:id",
  validation(shareProfileSchema),
  u.shareProfile,
);
userRouter.patch(
  "/updatePassword",
  authentication,
  validation(updatePassSchema),
  u.updatePassword,
);
