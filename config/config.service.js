import { config } from "dotenv";
import { resolve } from "node:path";

export const NODE_ENV = process.env.NODE_ENV;

config({ path: resolve(`config/.env.${NODE_ENV}`) });

export const PORT = process.env.PORT || 3000;
export const DB_URI = process.env.DB_URI;
export const SALT_ROUND = process.env.SALT_ROUND;
export const ENCRYPT_SK = process.env.ENCRYPT_SK;
export const ACCESS_JWT_SECRET = process.env.ACCESS_JWT_SECRET;
export const REFRESH_JWT_SECRET = process.env.REFRESH_JWT_SECRET;
export const EMAIL = process.env.EMAIL;
export const PASS = process.env.PASS;
export const CLIENT_ID = process.env.CLIENT_ID;
export const REDIS_URL = process.env.REDIS_URL;
