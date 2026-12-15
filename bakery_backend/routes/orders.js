import express from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import { auth, requireAdmin } from '../middleware/auth.js';
import { ApiError, ValidationError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { normalizeOrderItems, text, validateFulfillment } from '../utils/validation.js';

const router = express.Router();

function parseObjectId(value) {
  if (!mongoose.isValidObjectId(value)) {
    throw new ApiError(400, 'Invalid order id');
  }
  return value;
}

// GET the signed-in user's orders
router.get(
  '/mine',
  auth,
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(orders);
  })
);

// GET all orders (admin only)
router.get(
  '/',
  auth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const orders = await Order.find().sort({ date: -1 });
    res.json(orders);
  })
);

// POST a new order (signed-in customers)
router.post(
  '/',
  auth,
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const { items, error } = normalizeOrderItems(body.items);
    if (error) {
      throw new ApiError(400, error);
    }

    const fulfillmentErrors = validateFulfillment(body);
    if (Object.keys(fulfillmentErrors).length > 0) {
      throw new ValidationError(fulfillmentErrors);
    }

    const fulfillment = text(body.fulfillment) || 'pickup';
    const addressInput =
      body.address && typeof body.address === 'object' ? body.address : {};
    const address =
      fulfillment === 'delivery'
        ? {
            line1: text(addressInput.line1),
            line2: text(addressInput.line2),
            city: text(addressInput.city),
            state: text(addressInput.state),
            postalCode: text(addressInput.postalCode),
            instructions: text(addressInput.instructions),
          }
        : undefined;

    // Prices and names always come from the menu, never from the client.
    const menuItems = await MenuItem.find({ id: { $in: items.map((item) => item.id) } });
    const menuById = new Map(menuItems.map((menuItem) => [menuItem.id, menuItem]));

    const unavailable = items.filter((item) => !menuById.has(item.id));
    if (unavailable.length > 0) {
      throw new ApiError(400, 'Some items are no longer available.', {
        items: `Unavailable item ids: ${unavailable.map((item) => item.id).join(', ')}`,
      });
    }

    const normalizedItems = items.map((item) => {
      const menuItem = menuById.get(item.id);
      return {
        id: menuItem.id,
        name: menuItem.name,
        qty: item.qty,
        price: menuItem.price,
      };
    });

    const total = Number(
      normalizedItems
        .reduce((sum, item) => sum + item.price * item.qty, 0)
        .toFixed(2)
    );

    const newOrder = await Order.create({
      userId: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      items: normalizedItems,
      total,
      fulfillment,
      contactPhone: text(body.contactPhone),
      address,
      tableNumber: text(body.tableNumber),
      notes: text(body.notes),
      status: 'placed',
    });

    res.status(201).json({ message: 'Order placed successfully', order: newOrder });
  })
);

// GET a single order (owner or admin)
router.get(
  '/:id',
  auth,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(parseObjectId(req.params.id));

    if (!order) {
      throw new ApiError(404, 'Order not found');
    }

    const isOwner = order.userId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      throw new ApiError(403, 'You do not have access to this order');
    }

    res.json(order);
  })
);

// PATCH an order's status (admin only)
router.patch(
  '/:id/status',
  auth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { status } = req.body ?? {};

    if (!Order.ORDER_STATUSES.includes(status)) {
      throw new ApiError(
        400,
        `Status must be one of: ${Order.ORDER_STATUSES.join(', ')}`
      );
    }

    const order = await Order.findByIdAndUpdate(
      parseObjectId(req.params.id),
      { status },
      { returnDocument: 'after', runValidators: true }
    );

    if (!order) {
      throw new ApiError(404, 'Order not found');
    }

    res.json(order);
  })
);

export default router;
