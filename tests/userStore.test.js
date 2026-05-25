const createUserStore = require('../src/store/userStore');

describe('userStore (in-memory)', () => {
  let store;

  beforeEach(() => {
    store = createUserStore();
  });

  describe('create()', () => {
    it('stores a new user and returns it with an id and createdAt', () => {
      const user = store.create({
        email: 'alice@example.com',
        passwordHash: 'hashed-pw',
        name: 'Alice',
      });

      expect(user).toMatchObject({
        email: 'alice@example.com',
        passwordHash: 'hashed-pw',
        name: 'Alice',
      });
      expect(typeof user.id).toBe('string');
      expect(user.id.length).toBeGreaterThan(0);
      expect(user.createdAt).toBeInstanceOf(Date);
    });

    it('normalises email to lowercase and trims whitespace', () => {
      const user = store.create({
        email: '  Bob@Example.COM ',
        passwordHash: 'h',
        name: 'Bob',
      });

      expect(user.email).toBe('bob@example.com');
    });

    it('throws when a user with the same email already exists (case-insensitive)', () => {
      store.create({ email: 'carol@example.com', passwordHash: 'h', name: 'Carol' });

      expect(() =>
        store.create({ email: 'CAROL@example.com', passwordHash: 'h2', name: 'Carol2' })
      ).toThrow(/already exists/i);
    });

    it('assigns unique ids to different users', () => {
      const a = store.create({ email: 'a@a.com', passwordHash: 'h', name: 'A' });
      const b = store.create({ email: 'b@b.com', passwordHash: 'h', name: 'B' });
      expect(a.id).not.toBe(b.id);
    });
  });

  describe('findByEmail()', () => {
    it('returns null when no user matches', () => {
      expect(store.findByEmail('nobody@example.com')).toBeNull();
    });

    it('finds an existing user case-insensitively', () => {
      const created = store.create({
        email: 'dave@example.com',
        passwordHash: 'h',
        name: 'Dave',
      });

      expect(store.findByEmail('DAVE@example.com')).toEqual(created);
    });
  });

  describe('findById()', () => {
    it('returns null when no user matches', () => {
      expect(store.findById('missing-id')).toBeNull();
    });

    it('finds an existing user by id', () => {
      const created = store.create({
        email: 'erin@example.com',
        passwordHash: 'h',
        name: 'Erin',
      });
      expect(store.findById(created.id)).toEqual(created);
    });
  });

  describe('reset()', () => {
    it('removes all users (used by tests)', () => {
      store.create({ email: 'x@x.com', passwordHash: 'h', name: 'X' });
      store.reset();
      expect(store.findByEmail('x@x.com')).toBeNull();
    });
  });
});
