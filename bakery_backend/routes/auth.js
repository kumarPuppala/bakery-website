import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
import { ApiError, ValidationError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { text, validateLogin, validateRegistration } from '../utils/validation.js';

const router = express.Router();
const BCRYPT_ROUNDS = 12;

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
}

// POST /api/auth/register
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const errors = validateRegistration(body);
    if (Object.keys(errors).length > 0) {
      throw new ValidationError(errors);
    }

    const passwordHash = await bcrypt.hash(body.password, BCRYPT_ROUNDS);
    const user = await User.create({
      name: text(body.name),
      email: text(body.email).toLowerCase(),
      passwordHash,
      role: 'customer',
    });

    res.status(201).json({
      token: signToken(user),
      user: user.toSafeJSON(),
    });
  })
);

// POST /api/auth/login
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const errors = validateLogin(body);
    if (Object.keys(errors).length > 0) {
      throw new ValidationError(errors);
    }

    const user = await User.findOne({ email: text(body.email).toLowerCase() });
    if (!user) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const passwordMatches = await bcrypt.compare(body.password, user.passwordHash);
    if (!passwordMatches) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    res.json({
      token: signToken(user),
      user: user.toSafeJSON(),
    });
  })
);

// GET /api/auth/me
router.get('/me', auth, (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});

export default router;
