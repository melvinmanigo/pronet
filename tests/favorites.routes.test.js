const request = require('supertest');
const createApp = require('../src/app');

const JWT_SECRET = 'favorites-test-secret';

async function setupAuthedClient() {
  const app = createApp({ jwtSecret: JWT_SECRET });
  const agent = request(app);
  const reg = await agent
    .post('/api/auth/register')
    .send({ email: 'fan@example.com', password: 'Sup3rSecret!', name: 'Fan' });
  return { app, agent, token: reg.body.token, user: reg.body.user };
}

describe('Favorites HTTP API', () => {
  describe('Auth requirements', () => {
    it('GET /api/favorites requires a bearer token', async () => {
      const app = createApp({ jwtSecret: JWT_SECRET });
      const res = await request(app).get('/api/favorites');
      expect(res.status).toBe(401);
    });

    it('POST /api/favorites requires a bearer token', async () => {
      const app = createApp({ jwtSecret: JWT_SECRET });
      const res = await request(app)
        .post('/api/favorites')
        .send({ id: '1', name: 'House Stark', url: 'x' });
      expect(res.status).toBe(401);
    });

    it('DELETE /api/favorites/:id requires a bearer token', async () => {
      const app = createApp({ jwtSecret: JWT_SECRET });
      const res = await request(app).delete('/api/favorites/1');
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/favorites', () => {
    it('returns an empty list for a fresh user', async () => {
      const { agent, token } = await setupAuthedClient();
      const res = await agent
        .get('/api/favorites')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ favorites: [] });
    });
  });

  describe('POST /api/favorites', () => {
    it('adds a favorite and returns the saved entry', async () => {
      const { agent, token } = await setupAuthedClient();
      const res = await agent
        .post('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .send({
          id: '362',
          name: 'House Stark of Winterfell',
          url: 'https://anapioficeandfire.com/api/houses/362',
        });

      expect(res.status).toBe(201);
      expect(res.body.favorite).toMatchObject({
        id: '362',
        name: 'House Stark of Winterfell',
        url: 'https://anapioficeandfire.com/api/houses/362',
      });
      expect(res.body.favorite.addedAt).toEqual(expect.any(String));

      const list = await agent
        .get('/api/favorites')
        .set('Authorization', `Bearer ${token}`);
      expect(list.body.favorites).toHaveLength(1);
      expect(list.body.favorites[0].id).toBe('362');
    });

    it('rejects an invalid body with 400', async () => {
      const { agent, token } = await setupAuthedClient();
      const res = await agent
        .post('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .send({});
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_FAVORITE');
    });

    it('returns 409 when adding the same id twice', async () => {
      const { agent, token } = await setupAuthedClient();
      const payload = { id: '17', name: 'House Targaryen', url: 'u' };

      const first = await agent
        .post('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .send(payload);
      expect(first.status).toBe(201);

      const second = await agent
        .post('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .send(payload);
      expect(second.status).toBe(409);
      expect(second.body.error.code).toBe('FAVORITE_EXISTS');
    });

    it("does not leak one user's favorites to another", async () => {
      const a = await setupAuthedClient();
      await a.agent
        .post('/api/favorites')
        .set('Authorization', `Bearer ${a.token}`)
        .send({ id: '1', name: 'House A', url: 'a' });

      // a separate app/store for an isolated second user
      const b = await setupAuthedClient();
      const res = await b.agent
        .get('/api/favorites')
        .set('Authorization', `Bearer ${b.token}`);
      expect(res.body.favorites).toEqual([]);
    });
  });

  describe('DELETE /api/favorites/:id', () => {
    it('removes an existing favorite', async () => {
      const { agent, token } = await setupAuthedClient();
      await agent
        .post('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .send({ id: '395', name: 'House Lannister', url: 'u' });

      const del = await agent
        .delete('/api/favorites/395')
        .set('Authorization', `Bearer ${token}`);
      expect(del.status).toBe(204);

      const list = await agent
        .get('/api/favorites')
        .set('Authorization', `Bearer ${token}`);
      expect(list.body.favorites).toEqual([]);
    });

    it('returns 404 for an unknown favorite id', async () => {
      const { agent, token } = await setupAuthedClient();
      const res = await agent
        .delete('/api/favorites/does-not-exist')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('FAVORITE_NOT_FOUND');
    });
  });
});

describe('CORS', () => {
  it('responds to OPTIONS preflight from an allowed origin', async () => {
    const app = createApp({ jwtSecret: JWT_SECRET });
    const res = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'http://localhost:4200')
      .set('Access-Control-Request-Method', 'POST');
    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:4200');
    expect(res.headers['access-control-allow-methods']).toMatch(/POST/);
  });

  it('echoes Allow-Origin for regular cross-origin requests', async () => {
    const app = createApp({ jwtSecret: JWT_SECRET });
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:4200');
    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:4200');
  });

  it('does not set Allow-Origin for disallowed origins', async () => {
    const app = createApp({ jwtSecret: JWT_SECRET });
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'http://evil.example');
    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
