class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const badRequest = (code, message, details) => new HttpError(400, code, message, details);
const notFound = (code, message) => new HttpError(404, code, message);
const unprocessable = (code, message, details) => new HttpError(422, code, message, details);

module.exports = { HttpError, badRequest, notFound, unprocessable };
