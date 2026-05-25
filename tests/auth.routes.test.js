const request = require('supertest');
const createApp = require('../src/app');

const JWT_SECRET = 'integration-test-secret';

describe('Auth HTTP API', () => {
  let app;

  beforeEach(() => {
    app = createApp({ jwtSecret: JWT_SECRET, jwtExpiresIn: '1h' });
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user and returns 201 with user + token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'alice@example.com', password: 'Sup3rSecret!', name: 'Alice' });

      expect(res.status).toBe(201);
      expect(res.body.user).toMatchObject({ email: 'alice@example.com', name: 'Alice' });
      expect(res.body.user).not.toHaveProperty('passwordHash');
      expect(typeof res.body.token).toBe('string');
    });

    it('returns 400 with field-level errors for invalid input', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'not-email', password: 'short', name: '' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
      expect(typeof res.body.error.message).toBe('string');
      expect(res.body.error.code).toBeDefined();
    });

    it('returns 409 when registering a duplicate email', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ email: 'dup@example.com', password: 'Sup3rSecret!', name: 'D' });

      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'DUP@example.com', password: 'AnotherPass1', name: 'D2' });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EMAIL_TAKEN');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ email: 'bob@example.com', password: 'Sup3rSecret!', name: 'Bob' });
    });

    it('returns 200 + user + token on valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'bob@example.com', password: 'Sup3rSecret!' });

      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe('bob@example.com');
      expect(typeof res.body.token).toBe('string');
    });

    it('returns 401 for unknown email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'ghost@example.com', password: 'Sup3rSecret!' });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('returns 401 for wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'bob@example.com', password: 'WrongPass1' });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns 401 without a token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('returns 401 with a malformed token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer not-a-token');
      expect(res.status).toBe(401);
    });

    it('returns the current user with a valid bearer token', async () => {
      const reg = await request(app)
        .post('/api/auth/register')
        .send({ email: 'carol@example.com', password: 'Sup3rSecret!', name: 'Carol' });

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${reg.body.token}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toMatchObject({ email: 'carol@example.com', name: 'Carol' });
      expect(res.body.user).not.toHaveProperty('passwordHash');
    });
  });

  describe('Non-API routes', () => {
    it('returns 404 JSON for the root path (API-only server)', async () => {
      const res = await request(app).get('/');
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });

    it('returns 404 JSON for any non-API path', async () => {
      const res = await request(app).get('/login');
      expect(res.status).toBe(404);
      expect(res.headers['content-type']).toMatch(/json/);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });
  });
});
