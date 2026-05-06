import { redis_client } from "./connection.redis.js";

export const revokedKey = ({ userId, jti }) => {
  return `revoked::${userId}::${jti}`;
};

export const getKey = (userId) => {
  return `revoked::${userId}`;
};

export const otpKey = (email) => {
  return `otp::${email}`;
};

export const maxOtpKey = (email) => {
  return `${otpKey(email)}::max`;
};

export const blockedOtpKey = (email) => {
  return `${otpKey(email)}::blocked`;
};

export const set = async ({ key, value, ttl }) => {
  try {
    const data = typeof value === "string" ? value : JSON.stringify(value);

    return ttl
      ? await redis_client.setEx(key, ttl, data)
      : await redis_client.set(key, data);
  } catch (error) {
    console.log("Redis SET error:", error);
  }
};

export const update = async ({ key, value, ttl }) => {
  try {
    if (!(await redis_client.exists(key))) return 0;
    return await set({ key, value, ttl });
  } catch (error) {
    console.log("Redis UPDATE error:", error);
  }
};

export const get = async (key) => {
  try {
    try {
      return JSON.parse(await redis_client.get(key));
    } catch (error) {
      return await redis_client.get(key);
    }
  } catch (error) {
    console.log("Redis GET error:", error);
  }
};

export const ttl = async (key) => {
  try {
    return await redis_client.ttl(key);
  } catch (error) {
    console.log("Redis TTL error:", error);
  }
};

export const expire = async ({ key, ttl }) => {
  try {
    return await redis_client.expire(key, ttl);
  } catch (error) {
    console.log("Redis EXPIRE error:", error);
  }
};

export const exists = async (key) => {
  try {
    return await redis_client.exists(key);
  } catch (error) {
    console.log("Redis EXISTS error:", error);
  }
};

export const deleteKey = async (key) => {
  try {
    if (!key.length) return 0;
    return await redis_client.del(key);
  } catch (error) {
    console.log("Redis DELETE error:", error);
  }
};

export const keys = async (pattern) => {
  try {
    return await redis_client.keys(`${pattern}*`);
  } catch (error) {
    console.log("Redis KEYS error:", error);
  }
};

export const increment = async (key, ttlTime = 120) => {
  try {
    const value = await redis_client.incr(key);

    const currentTTL = await redis_client.ttl(key);

    if (currentTTL === -1) {
      await redis_client.expire(key, ttlTime);
    }

    return value;
  } catch (error) {
    console.log("Redis INCREMENT error:", error);
  }
};
