// Express only treats middleware with exactly 4 parameters as an error handler, so `next` stays.
export const errorHandler = (err, req, res, next) => {
  let status = err.statusCode;
  let message = err.message;

  if (!status) {
    if (err.http_code === 400) {
      status = 400;
    } else if (err.http_code) {
      status = 502;
      message = 'Image upload service error';
    } else if (err.name === 'MulterError') {
      status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large (max 10 MB)' : err.message;
    } else if (err.code === 11000) {
      status = 409;
      message = 'An account with this value already exists';
    } else if (err.name === 'ValidationError' || err.name === 'CastError') {
      status = 400;
    } else {
      status = 500;
      message = 'Internal server error';
    }
  }

  if (status >= 500) console.error(err);
  res.status(status).json({ error: message });
};
