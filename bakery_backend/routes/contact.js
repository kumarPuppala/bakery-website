import express from 'express';
import ContactMessage from '../models/ContactMessage.js';
import { auth, requireAdmin } from '../middleware/auth.js';
import { ValidationError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { text, validateContactMessage } from '../utils/validation.js';

const router = express.Router();

// POST a contact message (public)
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const errors = validateContactMessage(body);
    if (Object.keys(errors).length > 0) {
      throw new ValidationError(errors);
    }

    const saved = await ContactMessage.create({
      name: text(body.name),
      email: text(body.email).toLowerCase(),
      subject: text(body.subject),
      message: text(body.message),
    });

    res.status(201).json({ message: 'Message received', contactMessage: saved });
  })
);

// GET all messages (admin only)
router.get(
  '/',
  auth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(messages);
  })
);

export default router;
