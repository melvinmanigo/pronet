'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const BCRYPT_ROUNDS = 10;

function makeError(code, message, status) {
  const err = new Error(message);
  err.code = code;
  if (status) err.status = status;
  return err;
}

function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
  };
}

function createAuthService({ store, jwtSecret, jwtExpiresIn = '2h' }) {
  if (!store) throw new Error('authService requires a user store');
  if (!jwtSecret) throw new Error('authService requires a jwtSecret');

  function signToken(user) {
    return jwt.sign({ sub: user.id, email: user.email }, jwtSecret, {
      expiresIn: jwtExpiresIn,
    });
  }

  async function register({ email, password, name }) {
    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const safePassword = typeof password === 'string' ? password : '';

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      throw makeError('INVALID_EMAIL', 'Please provide a valid email address.', 400);
    }
    if (!trimmedName) {
      throw makeError('INVALID_NAME', 'Name is required.', 400);
    }
    if (safePassword.length < MIN_PASSWORD_LENGTH) {
      throw makeError(
        'WEAK_PASSWORD',
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
        400
      );
    }

    if (store.findByEmail(trimmedEmail)) {
      throw makeError('EMAIL_TAKEN', 'A user with that email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(safePassword, BCRYPT_ROUNDS);
    let user;
    try {
      user = store.create({ email: trimmedEmail, passwordHash, name: trimmedName });
    } catch (err) {
      if (err.code === 'EMAIL_TAKEN') {
        throw makeError('EMAIL_TAKEN', 'A user with that email already exists.', 409);
      }
      throw err;
    }

    return { user: toPublicUser(user), token: signToken(user) };
  }

  async function login({ email, password }) {
    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const safePassword = typeof password === 'string' ? password : '';
    const genericError = makeError(
      'INVALID_CREDENTIALS',
      'Incorrect email or password.',
      401
    );

    if (!trimmedEmail || !safePassword) {
      throw genericError;
    }

    const user = store.findByEmail(trimmedEmail);
    if (!user) {
      // Constant-time-ish: still run a hash compare against a dummy hash
      await bcrypt.compare(safePassword, '$2a$10$abcdefghijklmnopqrstuv');
      throw genericError;
    }

    const ok = await bcrypt.compare(safePassword, user.passwordHash);
    if (!ok) throw genericError;

    return { user: toPublicUser(user), token: signToken(user) };
  }

  function verifyToken(token) {
    let decoded;
    try {
      decoded = jwt.verify(token, jwtSecret);
    } catch (err) {
      const wrapped = makeError('INVALID_TOKEN', 'Invalid or expired token.', 401);
      wrapped.cause = err;
      throw wrapped;
    }

    const user = store.findById(decoded.sub);
    if (!user) {
      throw makeError('INVALID_TOKEN', 'Invalid or expired token.', 401);
    }
    return toPublicUser(user);
  }

  return { register, login, verifyToken };
}

module.exports = createAuthService;
module.exports.toPublicUser = toPublicUser;
