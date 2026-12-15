export class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
    this.expose = true;
  }
}

export class ValidationError extends ApiError {
  constructor(errors = {}) {
    super(400, 'Please fix the highlighted fields.', errors);
    this.name = 'ValidationError';
  }
}
