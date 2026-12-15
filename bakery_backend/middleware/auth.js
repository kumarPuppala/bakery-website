import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

function extractToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return null;
  }
  return header.slice(7).trim();
}

// Verifies the JWT and attaches the current user to the request.
export async function auth(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return next(new ApiError(401, 'Authentication required'));
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(new ApiError(401, 'Invalid or expired token'));
  }

  try {
    const user = await User.findById(payload.sub);

    if (!user) {
      return next(new ApiError(401, 'Account no longer exists'));
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

// Must run after `auth`.
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new ApiError(403, 'Admin access required'));
  }
  return next();
}
