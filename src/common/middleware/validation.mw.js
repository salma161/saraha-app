import { errException } from "../utils/response/error.response.js";

export const validation = (schema) => {
  return async (req, res, next) => {
    const errors = [];

    for (const key of Object.keys(schema) || []) {
      const result = schema[key].validate(req[key], { abortEarly: false });
      if (result.error) {
        errors.push({
          key,
          details: result.error.details.map((ele) => {
            return { path: ele.path, msg: ele.message };
          }),
        });
      }
    }
    if (errors.length) {
      throw errException({ msg: "validation err", extra: errors });
    }
    next();
  };
};
