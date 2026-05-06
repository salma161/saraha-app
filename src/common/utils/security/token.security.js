import jwt from "jsonwebtoken";

import { randomUUID } from "node:crypto";
import { ACCESS_JWT_SECRET, REFRESH_JWT_SECRET } from "../../../../config/config.service.js";

export const generateToken = async ({
  payload = {},
  secret = ACCESS_JWT_SECRET,
  opt = {},
} = {}) => {
  return jwt.sign(payload, secret, opt);
};

export const verifyToken = async ({
  token,
  secret = ACCESS_JWT_SECRET,
} = {}) => {
  return jwt.verify(token, secret);
};

export const createLoginCredentials = async (user) => {
  const jwtid = randomUUID();
  const accessToken = await generateToken({
    payload: { id: user._id },
    opt: { expiresIn: 60 * 30, jwtid },
  });

  const refreshToken = await generateToken({
    payload: { id: user._id },
    secret: REFRESH_JWT_SECRET,
    opt: {
      expiresIn: "1y",
      jwtid,
    },
  });

  return { accessToken, refreshToken };
};
