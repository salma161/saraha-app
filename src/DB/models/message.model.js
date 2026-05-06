import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
      minLength: 1,
    },
    attachments: [String],
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  {
    validateBeforeSave: true,
    optimisticConcurrency: true,
    strict: true,
    timestamps: true,
    strictQuery: true,
  },
);

export const messageModel =
  mongoose.model.message || mongoose.model("message", messageSchema);
