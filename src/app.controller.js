import express from "express";
import cors from "cors";

import {
  globalErrHandler,
  notfoundException,
} from "./common/utils/response/error.response.js";
import { checkConnection } from "./DB/connectionDB.js";
import { userRouter } from "./modules/users/user.controller.js";
import { authRouter } from "./modules/auth/auth.controller.js";
import { successRes } from "./common/utils/response/success.response.js";
import { redisConnection } from "./DB/redis/connection.redis.js";
import { messageRouter } from "./modules/messages/message.controller.js";
import helmet from "helmet";
import { PORT } from "../config/config.service.js";

const app = express();

export const bootstrap = () => {
  app.use(cors(), helmet(), express.json());
  app.use("/uploads", express.static("uploads"));

  checkConnection();
  redisConnection();

  app.get("/", (req, res) => successRes({ res, msg: "welcome to sarahaApp" }));

  app.use("/auth", authRouter);
  app.use("/user", userRouter);
  app.use("/message", messageRouter);

  app.use("{/*demo}", (req, res, next) => {
    throw notfoundException({ msg: "page not found" });
  });
  app.use(globalErrHandler);
  app.listen(PORT, () => console.log(`Example app listening on port ${PORT}!`));
};
