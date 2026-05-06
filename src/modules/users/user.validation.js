import joi from "joi";
import { generalRules } from "../../common/utils/generalRules.js";
import { genderEnums } from "../../common/enums/user.enums.js";

export const shareProfileSchema = {
  params: joi
    .object()
    .keys({
      id: generalRules.id.required(),
    })
    .required(),
};

export const updateProfileSchema = {
  body: joi
    .object()
    .keys({
      phone: joi.string(),
      gender: generalRules.gender,
      firstName: joi.string().min(3).max(15),
      lastName: joi.string().min(3).max(15),
    })
    .required(),
};

export const updatePassSchema = {
  body: joi
    .object()
    .keys({
      oldPassword: generalRules.password.required(),
      newPassword: generalRules.password.required(),
      cPassword: joi.string().valid(joi.ref("newPassword")).required(),
    })
    .required(),
};
