import express from 'express';
import MenuItem from '../models/MenuItem.js';
import { auth, requireAdmin } from '../middleware/auth.js';
import { ApiError, ValidationError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  text,
  validateMenuId,
  validateMenuItem,
  validateMenuUpdate,
} from '../utils/validation.js';

const router = express.Router();

function parseId(value) {
  const id = validateMenuId(value);
  if (id === null) {
    throw new ApiError(400, 'Invalid menu item id');
  }
  return id;
}

// GET all menu items
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const items = await MenuItem.find().sort({ id: 1 });
    res.json(items);
  })
);

// GET a single menu item by ID
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = await MenuItem.findOne({ id: parseId(req.params.id) });
    if (!item) {
      throw new ApiError(404, 'Menu item not found');
    }
    res.json(item);
  })
);

// POST a new menu item (admin only)
router.post(
  '/',
  auth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const errors = validateMenuItem(body);
    if (Object.keys(errors).length > 0) {
      throw new ValidationError(errors);
    }

    const newItem = new MenuItem({
      id: Number(body.id),
      name: text(body.name),
      description: text(body.description),
      price: Number(body.price),
      category: text(body.category) || 'Pastries',
      image: text(body.image),
    });

    const savedItem = await newItem.save();
    res.status(201).json(savedItem);
  })
);

// PUT update a menu item (admin only)
router.put(
  '/:id',
  auth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const errors = validateMenuUpdate(body);
    if (Object.keys(errors).length > 0) {
      throw new ValidationError(errors);
    }

    const item = await MenuItem.findOne({ id: parseId(req.params.id) });
    if (!item) {
      throw new ApiError(404, 'Menu item not found');
    }

    if (body.name !== undefined) item.name = text(body.name);
    if (body.description !== undefined) item.description = text(body.description);
    if (body.price !== undefined) item.price = Number(body.price);
    if (body.category !== undefined) item.category = text(body.category);
    if (body.image !== undefined) item.image = text(body.image);

    const updatedItem = await item.save();
    res.json(updatedItem);
  })
);

// DELETE a menu item (admin only)
router.delete(
  '/:id',
  auth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const item = await MenuItem.findOne({ id });
    if (!item) {
      throw new ApiError(404, 'Menu item not found');
    }

    await MenuItem.deleteOne({ id });
    res.json({ message: 'Menu item deleted' });
  })
);

export default router;
