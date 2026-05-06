export const successRes = async ({
  res,
  msg = "done",
  status = 200,
  key = "data",
  data = undefined,
}) => {
  return res.status(status).json({ msg, [key]: data });
};
