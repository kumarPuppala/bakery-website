import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.JWT_SECRET = 'test-only-secret';
process.env.NODE_ENV = 'test';

const TEST_DB =
  process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/bakery_test';

if (!/bakery_test/.test(TEST_DB)) {
  throw new Error(
    `Refusing to run tests against "${TEST_DB}". MONGODB_URI_TEST must contain "bakery_test".`
  );
}

const { createApp } = await import('../app.js');
const { default: User } = await import('../models/User.js');
const { default: MenuItem } = await import('../models/MenuItem.js');

const app = createApp();
const api = request(app);

const tokens = {};

async function login(email, password) {
  const response = await api.post('/api/auth/login').send({ email, password });
  assert.equal(response.status, 200, `login failed for ${email}`);
  return response.body.token;
}

before(async () => {
  await mongoose.connect(TEST_DB);
  await mongoose.connection.dropDatabase();
  await Promise.all([User.init(), MenuItem.init()]);

  const passwordHash = await bcrypt.hash('Password123', 4);
  await User.create([
    {
      name: 'Test Admin',
      email: 'admin@test.local',
      passwordHash,
      role: 'admin',
    },
    {
      name: 'Test Customer',
      email: 'customer@test.local',
      passwordHash,
      role: 'customer',
    },
    {
      name: 'Other Customer',
      email: 'other@test.local',
      passwordHash,
      role: 'customer',
    },
  ]);

  await MenuItem.create([
    {
      id: 1,
      name: 'Chocolate Chip Cookies',
      description: 'Classic cookies with gooey centers.',
      price: 2.5,
      category: 'Sweets',
    },
    {
      id: 2,
      name: 'Cinnamon Rolls',
      description: 'Soft rolls with cream cheese frosting.',
      price: 4,
      category: 'Pastries',
    },
    {
      id: 3,
      name: 'Sourdough Loaf',
      description: 'Slow-fermented country sourdough.',
      price: 7,
      category: 'Breads',
    },
  ]);

  tokens.admin = await login('admin@test.local', 'Password123');
  tokens.customer = await login('customer@test.local', 'Password123');
  tokens.other = await login('other@test.local', 'Password123');
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('health and unknown routes', () => {
  it('returns a health payload', async () => {
    const response = await api.get('/api/health');
    assert.equal(response.status, 200);
    assert.deepEqual(response.body, { status: 'Backend is running!' });
  });

  it('returns JSON 404 for unknown API routes', async () => {
    const response = await api.get('/api/nope');
    assert.equal(response.status, 404);
    assert.equal(response.body.message, 'API route not found');
  });

  it('rejects malformed JSON bodies', async () => {
    const response = await api
      .post('/api/contact')
      .set('Content-Type', 'application/json')
      .send('{"name":');
    assert.equal(response.status, 400);
    assert.equal(response.body.message, 'Invalid JSON body');
  });
});

describe('auth', () => {
  it('rejects registration with invalid fields', async () => {
    const response = await api.post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
    });

    assert.equal(response.status, 400);
    assert.equal(response.body.message, 'Please fix the highlighted fields.');
    assert.ok(response.body.errors.name);
    assert.ok(response.body.errors.email);
    assert.ok(response.body.errors.password);
  });

  it('registers a customer and never exposes the password hash', async () => {
    const response = await api.post('/api/auth/register').send({
      name: 'New Customer',
      email: 'New.Customer@Example.com',
      password: 'Password123',
    });

    assert.equal(response.status, 201);
    assert.ok(response.body.token);
    assert.equal(response.body.user.email, 'new.customer@example.com');
    assert.equal(response.body.user.role, 'customer');
    assert.equal(response.body.user.passwordHash, undefined);

    const stored = await User.findOne({ email: 'new.customer@example.com' });
    assert.ok(stored.passwordHash.startsWith('$2'));
    assert.notEqual(stored.passwordHash, 'Password123');
  });

  it('rejects duplicate emails with 409', async () => {
    const response = await api.post('/api/auth/register').send({
      name: 'Duplicate',
      email: 'customer@test.local',
      password: 'Password123',
    });

    assert.equal(response.status, 409);
    assert.ok(response.body.errors.email);
  });

  it('rejects a wrong password', async () => {
    const response = await api.post('/api/auth/login').send({
      email: 'customer@test.local',
      password: 'WrongPassword',
    });

    assert.equal(response.status, 401);
    assert.equal(response.body.message, 'Invalid email or password.');
  });

  it('returns the current user for a valid token', async () => {
    const response = await api
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokens.customer}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.user.email, 'customer@test.local');
    assert.equal(response.body.user.passwordHash, undefined);
  });

  it('rejects missing and invalid tokens', async () => {
    const missing = await api.get('/api/auth/me');
    assert.equal(missing.status, 401);

    const invalid = await api
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not-a-token');
    assert.equal(invalid.status, 401);
  });
});

describe('menu', () => {
  it('lists menu items publicly', async () => {
    const response = await api.get('/api/menu');
    assert.equal(response.status, 200);
    assert.ok(response.body.length >= 3);
    assert.ok(response.body.every((item) => item.category));
  });

  it('rejects an invalid numeric id', async () => {
    const response = await api.get('/api/menu/not-a-number');
    assert.equal(response.status, 400);
    assert.equal(response.body.message, 'Invalid menu item id');
  });

  it('prevents customers from creating menu items', async () => {
    const response = await api
      .post('/api/menu')
      .set('Authorization', `Bearer ${tokens.customer}`)
      .send({
        id: 50,
        name: 'Forbidden Cookie',
        description: 'Should never be created.',
        price: 3,
      });

    assert.equal(response.status, 403);
  });

  it('lets admins create, update, and delete menu items', async () => {
    const created = await api
      .post('/api/menu')
      .set('Authorization', `Bearer ${tokens.admin}`)
      .send({
        id: 50,
        name: 'Almond Croissant',
        description: 'Flaky croissant filled with almond cream.',
        price: 4.75,
        category: 'Pastries',
        image: 'https://example.com/croissant.jpg',
      });

    assert.equal(created.status, 201);
    assert.equal(created.body.id, 50);

    const duplicate = await api
      .post('/api/menu')
      .set('Authorization', `Bearer ${tokens.admin}`)
      .send({
        id: 50,
        name: 'Another Croissant',
        description: 'Duplicate id should conflict.',
        price: 5,
      });
    assert.equal(duplicate.status, 409);

    const updated = await api
      .put('/api/menu/50')
      .set('Authorization', `Bearer ${tokens.admin}`)
      .send({ price: 5.25, category: 'Breads' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.price, 5.25);
    assert.equal(updated.body.category, 'Breads');

    const invalid = await api
      .put('/api/menu/50')
      .set('Authorization', `Bearer ${tokens.admin}`)
      .send({ price: 0 });
    assert.equal(invalid.status, 400);
    assert.ok(invalid.body.errors.price);

    const deleted = await api
      .delete('/api/menu/50')
      .set('Authorization', `Bearer ${tokens.admin}`);
    assert.equal(deleted.status, 200);

    const missing = await api.get('/api/menu/50');
    assert.equal(missing.status, 404);
  });
});

describe('orders', () => {
  let orderId;

  it('requires authentication to place an order', async () => {
    const response = await api.post('/api/orders').send({ items: [{ id: 1, qty: 1 }] });
    assert.equal(response.status, 401);
  });

  it('places an order using menu prices, not client prices', async () => {
    const response = await api
      .post('/api/orders')
      .set('Authorization', `Bearer ${tokens.customer}`)
      .send({
        total: 0.01,
        items: [
          { id: 1, name: 'Fake name', qty: 2, price: 0.01 },
          { id: 2, qty: 1, price: 0.01 },
        ],
      });

    assert.equal(response.status, 201);
    assert.equal(response.body.order.total, 9); // 2 × 2.50 + 1 × 4.00
    assert.equal(response.body.order.items[0].name, 'Chocolate Chip Cookies');
    assert.equal(response.body.order.items[0].price, 2.5);
    assert.equal(response.body.order.status, 'placed');
    assert.equal(response.body.order.fulfillment, 'pickup');
    orderId = response.body.order._id;
  });

  it('requires a phone and full address for delivery orders', async () => {
    const response = await api
      .post('/api/orders')
      .set('Authorization', `Bearer ${tokens.customer}`)
      .send({ fulfillment: 'delivery', items: [{ id: 1, qty: 1 }] });

    assert.equal(response.status, 400);
    assert.equal(response.body.message, 'Please fix the highlighted fields.');
    assert.ok(response.body.errors.contactPhone);
    assert.ok(response.body.errors['address.line1']);
    assert.ok(response.body.errors['address.city']);
    assert.ok(response.body.errors['address.postalCode']);
  });

  it('rejects unsupported fulfilment methods', async () => {
    const response = await api
      .post('/api/orders')
      .set('Authorization', `Bearer ${tokens.customer}`)
      .send({ fulfillment: 'teleport', items: [{ id: 1, qty: 1 }] });

    assert.equal(response.status, 400);
    assert.ok(response.body.errors.fulfillment);
  });

  it('stores delivery contact and address details', async () => {
    const response = await api
      .post('/api/orders')
      .set('Authorization', `Bearer ${tokens.customer}`)
      .send({
        items: [{ id: 3, qty: 2 }],
        fulfillment: 'delivery',
        contactPhone: '+1 (555) 010-2030',
        address: {
          line1: '12 Rose Lane',
          line2: 'Apt 4',
          city: 'Portland',
          state: 'OR',
          postalCode: '97205',
          instructions: 'Ring twice',
        },
        notes: 'Leave at the door',
      });

    assert.equal(response.status, 201);
    assert.equal(response.body.order.fulfillment, 'delivery');
    assert.equal(response.body.order.contactPhone, '+1 (555) 010-2030');
    assert.equal(response.body.order.address.line1, '12 Rose Lane');
    assert.equal(response.body.order.address.city, 'Portland');
    assert.equal(response.body.order.address.postalCode, '97205');
    assert.equal(response.body.order.notes, 'Leave at the door');
    assert.equal(response.body.order.total, 14); // 2 × 7.00, still menu-priced
  });

  it('rejects unavailable menu items', async () => {
    const response = await api
      .post('/api/orders')
      .set('Authorization', `Bearer ${tokens.customer}`)
      .send({ items: [{ id: 999, qty: 1 }] });

    assert.equal(response.status, 400);
    assert.match(response.body.errors.items, /999/);
  });

  it('returns the current user’s orders', async () => {
    const response = await api
      .get('/api/orders/mine')
      .set('Authorization', `Bearer ${tokens.customer}`);

    assert.equal(response.status, 200);
    assert.ok(response.body.some((order) => order._id === orderId));
    assert.ok(response.body.every((order) => order.userName === 'Test Customer'));
  });

  it('restricts single-order access to the owner or an admin', async () => {
    const owner = await api
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${tokens.customer}`);
    assert.equal(owner.status, 200);

    const admin = await api
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${tokens.admin}`);
    assert.equal(admin.status, 200);

    const other = await api
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${tokens.other}`);
    assert.equal(other.status, 403);

    const anonymous = await api.get(`/api/orders/${orderId}`);
    assert.equal(anonymous.status, 401);

    const invalid = await api
      .get('/api/orders/not-an-id')
      .set('Authorization', `Bearer ${tokens.customer}`);
    assert.equal(invalid.status, 400);
  });

  it('limits the all-orders list to admins', async () => {
    const customer = await api
      .get('/api/orders')
      .set('Authorization', `Bearer ${tokens.customer}`);
    assert.equal(customer.status, 403);

    const admin = await api
      .get('/api/orders')
      .set('Authorization', `Bearer ${tokens.admin}`);
    assert.equal(admin.status, 200);
    assert.ok(Array.isArray(admin.body));
  });

  it('lets admins update status and validates the value', async () => {
    const forbidden = await api
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${tokens.customer}`)
      .send({ status: 'ready' });
    assert.equal(forbidden.status, 403);

    const invalid = await api
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${tokens.admin}`)
      .send({ status: 'burning' });
    assert.equal(invalid.status, 400);

    const updated = await api
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${tokens.admin}`)
      .send({ status: 'preparing' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.status, 'preparing');
  });
});

describe('contact', () => {
  it('validates contact submissions', async () => {
    const response = await api.post('/api/contact').send({
      name: 'A',
      email: 'bad',
      message: 'short',
    });

    assert.equal(response.status, 400);
    assert.ok(response.body.errors.name);
    assert.ok(response.body.errors.email);
    assert.ok(response.body.errors.message);
  });

  it('stores a valid message and exposes it to admins only', async () => {
    const created = await api.post('/api/contact').send({
      name: 'Priya Sharma',
      email: 'PRIYA@Example.com',
      subject: 'Custom cake',
      message: 'Could I order a vanilla cake for Saturday morning?',
    });

    assert.equal(created.status, 201);
    assert.equal(created.body.contactMessage.email, 'priya@example.com');

    const anonymous = await api.get('/api/contact');
    assert.equal(anonymous.status, 401);

    const customer = await api
      .get('/api/contact')
      .set('Authorization', `Bearer ${tokens.customer}`);
    assert.equal(customer.status, 403);

    const admin = await api
      .get('/api/contact')
      .set('Authorization', `Bearer ${tokens.admin}`);
    assert.equal(admin.status, 200);
    assert.ok(admin.body.some((message) => message.email === 'priya@example.com'));
  });
});
