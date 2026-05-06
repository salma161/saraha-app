import joi from "joi";
import { generalRules } from "../../common/utils/generalRules.js";

export const login = {
  body: joi
    .object({
      email: generalRules.email.required(),
      password: generalRules.password.required(),
    })
    .required(),
};
export const signup = {
  body: login.body
    .append()
    .keys({
      userName: joi.string().required(),
      age: joi.number().min(18).max(60).required(),
      cPassword: generalRules.cPassword.required(),
      gender: generalRules.gender.required(),
      phone: joi.string().required(),
    })
    .required(),
  files: joi
    .object({
      profilePic: joi
        .array()
        .max(1)
        .items(generalRules.file.required())
        .required(),
      coverPics: joi
        .array()
        .max(2)
        .items(generalRules.file.required())
        .required(),
    })
    .required(),
};
export const confirmOtpSchema = {
  body: joi
    .object({
      email: generalRules.email.required(),
      otp: joi
        .string()
        .regex(/^[0-9]{6}$/)
        .required(),
    })
    .required(),
};

export const emailSchema = {
  body: joi.object({ email: generalRules.email.required() }).required(),
};

export const resetPassSchema = {
  body: emailSchema.body
    .append({
      newPassword: generalRules.password.required(),
      cPassword: joi.string().valid(joi.ref("newPassword")).required(),
      otp: joi
        .string()
        .regex(/^[0-9]{6}$/)
        .required(),
    })
    .required(),
};
