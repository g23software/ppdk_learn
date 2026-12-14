// An error that knows which HTTP status to send.
// Services throw it; the error handler in server.js turns it into JSON.
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
