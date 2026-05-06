import { notfoundException } from "../../common/utils/response/error.response.js";
import { successRes } from "../../common/utils/response/success.response.js";
import { create, find, findById, findOne } from "../../DB/DbService.js";
import { messageModel } from "../../DB/models/message.model.js";
import { userModel } from "../../DB/models/user.model.js";

export const sendMessage = async (req, res, next) => {
  const { content, userId } = req.body;

  const user = await findById({
    model: userModel,
    id: userId,
  });

  if (!user) {
    throw notfoundException({ msg: "user doesn't exist" });
  }
  let arr = [];
  if (req.files.length) {
    for (const file of req.files) {
      arr.push(file.path);
    }
  }

  const message = await create({
    model: messageModel,
    data: {
      content,
      userId,
      attachments: arr,
    },
  });

  return successRes({
    res,
    msg: "message sent",
    data: message,
    key: "message",
    status: 201,
  });
};

export const getMessage = async (req, res, next) => {
  const { messageId } = req.params;

  const message = await findOne({
    model: messageModel,
    data: {
      _id: messageId,
      userId: req.user.id,
    },
  });
  if (!message) {
    throw notfoundException({ msg: "message doesn't exist" });
  }

  return successRes({ res, msg: "done", data: message, key: "message" });
};

export const getAllMessages = async (req, res, next) => {
  const messages = await find({
    model: messageModel,
    data: {
      userId: req.user.id,
    },
  });

  return successRes({ res, msg: "done", data: messages, key: "messages" });
};
