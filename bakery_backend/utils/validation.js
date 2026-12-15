import { FULFILLMENT_METHODS } from './constants.js';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const ORDER_STATUSES = ['placed', 'preparing', 'ready', 'completed', 'cancelled'];

export function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function isEmail(value) {
  return EMAIL_PATTERN.test(text(value));
}

export function validateRegistration(body = {}) {
  const errors = {};

  if (text(body.name).length < 2 || text(body.name).length > 120) {
    errors.name = 'Name must be between 2 and 120 characters.';
  }

  if (!isEmail(body.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (typeof body.password !== 'string' || body.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }

  return errors;
}

export function validateLogin(body = {}) {
  const errors = {};

  if (!isEmail(body.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (typeof body.password !== 'string' || body.password.length === 0) {
    errors.password = 'Password is required.';
  }

  return errors;
}

export function validateContactMessage(body = {}) {
  const errors = {};

  if (text(body.name).length < 2 || text(body.name).length > 120) {
    errors.name = 'Name must be between 2 and 120 characters.';
  }

  if (!isEmail(body.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (text(body.subject).length > 160) {
    errors.subject = 'Subject must be 160 characters or fewer.';
  }

  const message = text(body.message);
  if (message.length < 10 || message.length > 5000) {
    errors.message = 'Message must be between 10 and 5000 characters.';
  }

  return errors;
}

export function validateMenuId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function validateMenuFields(body, { partial }) {
  const errors = {};

  if (!partial || body.id !== undefined) {
    const id = validateMenuId(body.id);
    if (id === null) {
      errors.id = 'Id must be a positive integer.';
    }
  }

  if (!partial || body.name !== undefined) {
    const name = text(body.name);
    if (name.length < 2 || name.length > 120) {
      errors.name = 'Name must be between 2 and 120 characters.';
    }
  }

  if (!partial || body.description !== undefined) {
    const description = text(body.description);
    if (description.length < 5 || description.length > 1000) {
      errors.description = 'Description must be between 5 and 1000 characters.';
    }
  }

  if (!partial || body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0 || price > 10000) {
      errors.price = 'Price must be a number between 0.01 and 10000.';
    }
  }

  if (body.category !== undefined) {
    const category = text(body.category);
    if (category.length < 2 || category.length > 60) {
      errors.category = 'Category must be between 2 and 60 characters.';
    }
  }

  if (body.image !== undefined && body.image !== null) {
    const image = text(body.image);
    if (image.length > 500) {
      errors.image = 'Image URL must be 500 characters or fewer.';
    }
  }

  return errors;
}

export function validateMenuItem(body = {}) {
  return validateMenuFields(body, { partial: false });
}

export function validateMenuUpdate(body = {}) {
  const fields = ['name', 'description', 'price', 'category', 'image'];
  const hasField = fields.some((field) => body[field] !== undefined);

  if (!hasField) {
    return { _form: 'Provide at least one field to update.' };
  }

  return validateMenuFields(body, { partial: true });
}

export function validateFulfillment(body = {}) {
  const errors = {};
  const fulfillment = text(body.fulfillment) || 'pickup';

  if (!FULFILLMENT_METHODS.includes(fulfillment)) {
    errors.fulfillment = 'Choose pickup, delivery, or dine-in.';
  }

  const phone = text(body.contactPhone);
  if (phone && !/^[+()\-.\s\d]{7,20}$/.test(phone)) {
    errors.contactPhone = 'Enter a valid phone number.';
  }
  if (fulfillment === 'delivery' && phone.length === 0) {
    errors.contactPhone = 'A phone number is required for delivery.';
  }

  if (fulfillment === 'delivery') {
    const address = body.address && typeof body.address === 'object' ? body.address : {};

    if (text(address.line1).length < 3) {
      errors['address.line1'] = 'Street address is required.';
    }
    if (text(address.city).length < 2) {
      errors['address.city'] = 'City is required.';
    }
    if (text(address.postalCode).length < 3) {
      errors['address.postalCode'] = 'Postal code is required.';
    }
    if (text(address.instructions).length > 300) {
      errors['address.instructions'] = 'Delivery instructions must be 300 characters or fewer.';
    }
  }

  if (text(body.tableNumber).length > 20) {
    errors.tableNumber = 'Table number must be 20 characters or fewer.';
  }

  if (text(body.notes).length > 500) {
    errors.notes = 'Order notes must be 500 characters or fewer.';
  }

  return errors;
}

export function normalizeOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'Order must contain at least one item.' };
  }

  if (items.length > 50) {
    return { error: 'Order cannot contain more than 50 line items.' };
  }

  const normalized = [];

  for (const item of items) {
    if (!item || typeof item !== 'object') {
      return { error: 'Order contains an invalid item.' };
    }

    const id = Number(item.id);
    const qty = Number(item.qty);

    if (!Number.isInteger(id) || id <= 0) {
      return { error: 'Order contains an invalid item id.' };
    }

    if (!Number.isInteger(qty) || qty <= 0 || qty > 99) {
      return { error: 'Item quantity must be a whole number between 1 and 99.' };
    }

    const existing = normalized.find((entry) => entry.id === id);
    if (existing) {
      existing.qty += qty;
      if (existing.qty > 99) {
        return { error: 'Item quantity cannot exceed 99.' };
      }
    } else {
      normalized.push({ id, qty });
    }
  }

  return { items: normalized };
}
