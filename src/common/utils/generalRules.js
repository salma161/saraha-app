import joi from "joi";
import { genderEnums } from "../enums/user.enums.js";
import { Types } from "mongoose";

export const generalRules = {
  id: joi.string().custom((value, helper) => {
    return Types.ObjectId.isValid(value)
      ? true
      : helper.message("invalid objectId");
  }),
  email: joi.string().email({
    minDomainSegments: 2,
    maxDomainSegments: 3,
    tlds: { allow: ["com", "net", "org"] },
  }),
  password: joi
    .string()
    .min(8)
    .max(20)
    .pattern(new RegExp("^[a-zA-Z0-9]{3,30}$")),
  cPassword: joi.string().valid(joi.ref("password")),
  gender: joi.string().valid(...Object.values(genderEnums)),
  file: joi
    .object({
      fieldname: joi.string().required(),
      originalname: joi.string().required(),
      encoding: joi.string().required(),
      mimetype: joi.string().required(),
      destination: joi.string().required(),
      filename: joi.string().required(),
      path: joi.string().required(),
      size: joi.number().required(),
    })
    .required(),
};
