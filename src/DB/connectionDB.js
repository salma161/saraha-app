import mongoose from "mongoose";
import { DB_URI } from "../../config/config.service.js";

export const checkConnection = async () => {
  try {
    await mongoose.connect(DB_URI, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log("DB connected successfully");
  } catch (err) {
    console.log(err);
  }
};
