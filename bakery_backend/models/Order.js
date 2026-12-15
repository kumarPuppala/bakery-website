import mongoose from 'mongoose';
import { FULFILLMENT_METHODS } from '../utils/constants.js';

const ORDER_STATUSES = ['placed', 'preparing', 'ready', 'completed', 'cancelled'];

const addressSchema = new mongoose.Schema(
  {
    line1: { type: String, trim: true, default: '' },
    line2: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    postalCode: { type: String, trim: true, default: '' },
    instructions: { type: String, trim: true, default: '', maxlength: 300 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  userEmail: {
    type: String,
  },
  items: [
    {
      id: Number,
      name: String,
      qty: Number,
      price: Number,
    },
  ],
  total: {
    type: Number,
    required: true,
  },
  fulfillment: {
    type: String,
    enum: FULFILLMENT_METHODS,
    default: 'pickup',
  },
  contactPhone: {
    type: String,
    trim: true,
    default: '',
  },
  address: {
    type: addressSchema,
    default: undefined,
  },
  tableNumber: {
    type: String,
    trim: true,
    default: '',
  },
  notes: {
    type: String,
    trim: true,
    default: '',
    maxlength: 500,
  },
  status: {
    type: String,
    enum: ORDER_STATUSES,
    default: 'placed',
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

orderSchema.statics.ORDER_STATUSES = ORDER_STATUSES;

const Order = mongoose.model('Order', orderSchema);
export default Order;
