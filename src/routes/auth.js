'use strict';

const express = require('express');

function createAuthRouter({ authService, requireAuth }) {
  const router = express.Router();

  router.post('/register', async (req, res, next) => {
    try {
      const { email, password, name } = req.body || {};
      const result = await authService.register({ email, password, name });
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const { email, password } = req.body || {};
      const result = await authService.login({ email, password });
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.get('/me', requireAuth, (req, res) => {
    res.json({ user: req.user });
  });

  return router;
}

module.exports = createAuthRouter;
