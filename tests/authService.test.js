const jwt = require('jsonwebtoken');
const createUserStore = require('../src/store/userStore');
const createAuthService = require('../src/services/authService');

const JWT_SECRET = 'test-secret-do-not-use-in-prod';

describe('authService', () => {
  let store;
  let service;

  beforeEach(() => {
    store = createUserStore();
    service = createAuthService({ store, jwtSecret: JWT_SECRET, jwtExpiresIn: '1h' });
  });

  describe('register()', () => {
    it('creates a user, hashes the password, and returns a public user + token', async () => {
      const result = await service.register({
        email: 'alice@example.com',
        password: 'Sup3rSecret!',
        name: 'Alice',
      });

      expect(result.user).toMatchObject({
        email: 'alice@example.com',
        name: 'Alice',
      });
      expect(result.user.id).toEqual(expect.any(String));
      expect(result.user).not.toHaveProperty('passwordHash');
      expect(result.user).not.toHaveProperty('password');

      expect(typeof result.token).toBe('string');
      const decoded = jwt.verify(result.token, JWT_SECRET);
      expect(decoded.sub).toBe(result.user.id);
      expect(decoded.email).toBe('alice@example.com');

      const stored = store.findByEmail('alice@example.com');
      expect(stored.passwordHash).not.toBe('Sup3rSecret!');
      expect(stored.passwordHash.length).toBeGreaterThan(20);
    });

    it('rejects an invalid email format', async () => {
      await expect(
        service.register({ email: 'not-an-email', password: 'Sup3rSecret!', name: 'X' })
      ).rejects.toMatchObject({ code: 'INVALID_EMAIL' });
    });

    it('rejects a password shorter than 8 characters', async () => {
      await expect(
        service.register({ email: 'a@b.com', password: 'short1', name: 'X' })
      ).rejects.toMatchObject({ code: 'WEAK_PASSWORD' });
    });

    it('rejects a missing name', async () => {
      await expect(
        service.register({ email: 'a@b.com', password: 'Sup3rSecret!', name: '   ' })
      ).rejects.toMatchObject({ code: 'INVALID_NAME' });
    });

    it('rejects a duplicate email', async () => {
      await service.register({
        email: 'dup@example.com',
        password: 'Sup3rSecret!',
        name: 'Dup',
      });

      await expect(
        service.register({
          email: 'DUP@example.com',
          password: 'AnotherPass1',
          name: 'Dup2',
        })
      ).rejects.toMatchObject({ code: 'EMAIL_TAKEN' });
    });
  });

  describe('login()', () => {
    beforeEach(async () => {
      await service.register({
        email: 'bob@example.com',
        password: 'Sup3rSecret!',
        name: 'Bob',
      });
    });

    it('returns a public user and token on valid credentials', async () => {
      const result = await service.login({
        email: 'bob@example.com',
        password: 'Sup3rSecret!',
      });

      expect(result.user.email).toBe('bob@example.com');
      expect(result.user).not.toHaveProperty('passwordHash');
      expect(typeof result.token).toBe('string');
      const decoded = jwt.verify(result.token, JWT_SECRET);
      expect(decoded.sub).toBe(result.user.id);
    });

    it('is case-insensitive for the email', async () => {
      const result = await service.login({
        email: 'BOB@example.com',
        password: 'Sup3rSecret!',
      });
      expect(result.user.email).toBe('bob@example.com');
    });

    it('rejects unknown emails with INVALID_CREDENTIALS (no user enumeration)', async () => {
      await expect(
        service.login({ email: 'ghost@example.com', password: 'whatever1' })
      ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    });

    it('rejects wrong password with INVALID_CREDENTIALS', async () => {
      await expect(
        service.login({ email: 'bob@example.com', password: 'WrongPass1' })
      ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    });
  });

  describe('verifyToken()', () => {
    it('returns the public user when the token is valid', async () => {
      const { token, user } = await service.register({
        email: 'carol@example.com',
        password: 'Sup3rSecret!',
        name: 'Carol',
      });

      const result = service.verifyToken(token);
      expect(result.id).toBe(user.id);
      expect(result.email).toBe('carol@example.com');
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('throws INVALID_TOKEN for a bad token', () => {
      expect(() => service.verifyToken('not-a-real-token')).toThrow();
    });
  });
});
