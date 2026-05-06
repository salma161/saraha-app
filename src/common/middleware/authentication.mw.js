import { findById, findOne } from "../../DB/DbService.js";
import { userModel } from "../../DB/models/user.model.js";
import { get, revokedKey } from "../../DB/redis/service.redis.js";
import { notfoundException } from "../utils/response/error.response.js";
import { verifyToken } from "../utils/security/token.security.js";

export const authentication = async (req, res, next) => {
  const { authorization } = req.headers;
  if (!authorization) {
    throw notfoundException({ msg: "token doesn't exist" });
  }

  
  const decoded = await verifyToken({ token: authorization });
 

  if (!decoded) {
    throw notfoundException({ msg: "invalid token" });
  }

  const user = await findById({
    model: userModel,
    id: decoded.id,
    select: "-password",
  });

  if (!user) {
    throw notfoundException({ msg: "user doesn't exist" });
  }

  if (user.changeCredentials && user.changeCredentials.getTime() > decoded.iat * 1000) {
    throw notfoundException({ msg: "token is expired, please login again" });
  }
  const revokedToken = await get(
    revokedKey({ userId: decoded.id, jti: decoded.jti }),
  );

  if (revokedToken) {
    throw notfoundException({ msg: "token is revoked, please login again" });
  }

  req.user = user;
  req.decoded = decoded;

  next();
};
