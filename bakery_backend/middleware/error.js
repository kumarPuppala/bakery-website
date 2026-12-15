import { ApiError } from '../utils/ApiError.js';

export function notFound(req, res) {
  res.status(404).json({ message: 'API route not found' });
}

// Centralized error responder: every API error leaves in the same JSON shape.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || 500;
  let message = error.message || 'Something went wrong';
  let errors = error.errors;

  if (error.name === 'ValidationError' && error.errors && !error.statusCode) {
    statusCode = 400;
    message = 'Please fix the highlighted fields.';
    errors = Object.fromEntries(
      Object.entries(error.errors).map(([field, detail]) => [field, detail.message])
    );
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${error.path || 'value'}`;
    errors = undefined;
  } else if (error.code === 11000) {
    statusCode = 409;
    if (error.keyPattern?.email) {
      message = 'An account with this email already exists.';
      errors = { email: 'This email is already registered.' };
    } else if (error.keyPattern?.id) {
      message = 'A menu item with this id already exists.';
      errors = { id: 'This menu item id is already in use.' };
    } else {
      message = 'A record with these details already exists.';
      errors = undefined;
    }
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON body';
    errors = undefined;
  } else if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
    errors = undefined;
  }

  if (statusCode >= 500) {
    console.error('Unhandled API error:', error);
    if (!(error instanceof ApiError)) {
      message = 'Internal server error';
    }
  }

  const payload = { message };
  if (errors && Object.keys(errors).length > 0) {
    payload.errors = errors;
  }

  res.status(statusCode).json(payload);
}
