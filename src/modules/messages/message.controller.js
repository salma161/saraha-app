import { Router } from "express";
import * as m from "./message.service.js";
import * as validators from "./message.validation.js";
import { localFileUpload } from "../../common/utils/multer/local.multer.js";
import { fileTypes } from "../../common/utils/multer/validation.multer.js";
import { validation } from "../../common/middleware/validation.mw.js";
import { authentication } from "./../../common/middleware/authentication.mw.js";

export const messageRouter = Router();

messageRouter.post(
  "/send-message",
  localFileUpload({
    customPath: "messages",
    validation: fileTypes.image,
  }).array("attachments", 3),
  validation(validators.sendMessageSchema),
  m.sendMessage,
);

messageRouter.get(
  "/:id",
  authentication,
  validation(validators.getMessageSchema),
  m.getMessage,
);

messageRouter.get("/", authentication, m.getAllMessages);
