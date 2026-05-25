'use strict';

const express = require('express');

function makeError(code, message, status) {
  const err = new Error(message);
  err.code = code;
  err.status = status;
  return err;
}

function normaliseId(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function createFavoritesRouter({ favoritesStore, requireAuth }) {
  const router = express.Router();
  router.use(requireAuth);

  router.get('/', (req, res) => {
    res.json({ favorites: favoritesStore.listFor(req.user.id) });
  });

  router.post('/', (req, res, next) => {
    try {
      const body = req.body || {};
      const id = normaliseId(body.id);
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const url = typeof body.url === 'string' ? body.url.trim() : '';
      if (!id || !name) {
        throw makeError(
          'INVALID_FAVORITE',
          'Favorite must include an id and a name.',
          400
        );
      }
      const saved = favoritesStore.add(req.user.id, { id, name, url });
      res.status(201).json({ favorite: saved });
    } catch (err) {
      if (err.code === 'FAVORITE_EXISTS') {
        err.status = 409;
      }
      next(err);
    }
  });

  router.delete('/:id', (req, res, next) => {
    try {
      favoritesStore.remove(req.user.id, normaliseId(req.params.id));
      res.status(204).end();
    } catch (err) {
      if (err.code === 'FAVORITE_NOT_FOUND') {
        err.status = 404;
      }
      next(err);
    }
  });

  return router;
}

module.exports = createFavoritesRouter;
