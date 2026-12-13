const request = require('supertest');
const mongoose = require('mongoose');
const createApp = require('../../src/app');
const env = require('../../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../../src/config/database');
const { Tenant } = require('../../src/models/Tenant');
const { User } = require('../../src/models/User');

describe('Auth API (Integration)', () => {
  let app;

  beforeAll(async () => {
    await connectDatabase(env.mongodbTestUri);
    app = createApp();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Tenant.deleteMany({});
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Tenant.deleteMany({});
    await disconnectDatabase();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user and returns 201 with token and user', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'jane@ticketforge.dev',
        password: 'StrongPassword123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTruthy();
      expect(res.body.data.user).toMatchObject({
        name: 'Jane Doe',
        email: 'jane@ticketforge.dev',
        role: 'USER',
      });
      expect(res.body.data.user.passwordHash).toBeUndefined();
    });

    it('rejects duplicate email with 409 Conflict', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'jane@ticketforge.dev',
        password: 'StrongPassword123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Jane Two',
        email: 'JANE@ticketforge.dev',
        password: 'AnotherPassword123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('returns 400 with field errors when payload fails Zod validation', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'J',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
      expect(res.body.errors.length).toBeGreaterThanOrEqual(2);
    });

    it('ignores role escalation in public registration and assigns USER', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Sneaky User',
        email: 'sneaky@ticketforge.dev',
        password: 'StrongPassword123!',
        role: 'ADMIN',
      });

      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe('USER');
      const saved = await User.findById(res.body.data.user.id);
      expect(saved.role).toBe('USER');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'jane@ticketforge.dev',
        password: 'StrongPassword123!',
      });
    });

    it('returns 200 and JWT token for valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'jane@ticketforge.dev',
        password: 'StrongPassword123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTruthy();
      expect(res.body.data.user.email).toBe('jane@ticketforge.dev');
    });

    it('returns 401 for wrong password', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'jane@ticketforge.dev',
        password: 'WrongPassword!',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns 401 when unauthenticated', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('returns 200 with current user profile when authenticated', async () => {
      const registerRes = await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'jane@ticketforge.dev',
        password: 'StrongPassword123!',
      });

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${registerRes.body.data.token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.user.email).toBe('jane@ticketforge.dev');
    });
  });
});
