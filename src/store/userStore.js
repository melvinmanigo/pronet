'use strict';

const crypto = require('crypto');

function normaliseEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function createUserStore() {
  const usersById = new Map();
  const idByEmail = new Map();

  return {
    create({ email, passwordHash, name }) {
      const normalisedEmail = normaliseEmail(email);

      if (idByEmail.has(normalisedEmail)) {
        const err = new Error('A user with that email already exists.');
        err.code = 'EMAIL_TAKEN';
        throw err;
      }

      const user = {
        id: crypto.randomUUID(),
        email: normalisedEmail,
        passwordHash,
        name: typeof name === 'string' ? name.trim() : '',
        createdAt: new Date(),
      };

      usersById.set(user.id, user);
      idByEmail.set(normalisedEmail, user.id);
      return user;
    },

    findByEmail(email) {
      const id = idByEmail.get(normaliseEmail(email));
      if (!id) return null;
      return usersById.get(id) || null;
    },

    findById(id) {
      return usersById.get(id) || null;
    },

    reset() {
      usersById.clear();
      idByEmail.clear();
    },
  };
}

module.exports = createUserStore;
