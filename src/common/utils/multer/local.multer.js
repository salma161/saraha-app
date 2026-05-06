import multer from "multer";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { fileFilter } from "./validation.multer.js";

export const localFileUpload = ({
  customPath = "general",
  validation = [],
  maxSize = 5,
} = {}) => {
 
  
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      const fullPath = `uploads/${customPath}`;
      if (!existsSync(fullPath)) {
        mkdirSync(fullPath, { recursive: true });
      }
      cb(null, fullPath);
    },
    filename: function (req, file, cb) {
      const uniqueName = randomUUID() + "_" + file.originalname;
      cb(null, uniqueName);
    },
  });

  return multer({
    fileFilter: fileFilter(validation),
    storage,
    limits: {
      fileSize: maxSize * 1024 * 1024,
    },
  });
};
