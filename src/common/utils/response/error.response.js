export const globalErrHandler = (err, req, res, next) => {
   
    
  return res.status(err.cause?.status || 500).json({
    msg: err.message || "something went wrong",
     extra: err.cause?.extra,
    stack: err.stack,
  });
};

export const errException = ({
  msg = "fail",
  status = 400,
  extra = undefined,
} = {}) => {
  throw new Error(msg, { cause: { status, extra } });
};

export const conflictException = ({ msg = "conflict", extra } = {}) => {
  return errException({ msg, status: 409, extra });
};

export const notfoundException = ({ msg = "notfound", extra } = {}) => {
  return errException({ msg, status: 404, extra });
};
