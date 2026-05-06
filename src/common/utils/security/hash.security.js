import { hash, compare } from "bcrypt";
import { SALT_ROUND } from "../../../../config/config.service.js";


export const generateHash = async ({ text, salt = Number(SALT_ROUND) } = {}) => {
    
  return await hash(text, salt);
};

export const compareHash = async ({ text, cipherText } = {}) => {
  const match = await compare(text, cipherText);
  return match;
};
