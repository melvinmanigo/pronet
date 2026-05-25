'use strict';

function createFavoritesStore() {
  const byUserId = new Map();

  function listFor(userId) {
    return byUserId.get(userId) || [];
  }

  function add(userId, fav) {
    const current = listFor(userId);
    if (current.some((f) => f.id === fav.id)) {
      const err = new Error('Favorite already exists.');
      err.code = 'FAVORITE_EXISTS';
      throw err;
    }
    const saved = { ...fav, addedAt: new Date().toISOString() };
    byUserId.set(userId, [...current, saved]);
    console.log('[favoritesStore] state =', Object.fromEntries(byUserId));
    return saved;
  }

  function remove(userId, id) {
    const current = listFor(userId);
    const next = current.filter((f) => f.id !== id);
    if (next.length === current.length) {
      const err = new Error('Favorite not found.');
      err.code = 'FAVORITE_NOT_FOUND';
      throw err;
    }
    byUserId.set(userId, next);
    console.log('[favoritesStore] state =', Object.fromEntries(byUserId));
  }

  function reset() {
    byUserId.clear();
  }

  return { listFor, add, remove, reset };
}

module.exports = createFavoritesStore;
