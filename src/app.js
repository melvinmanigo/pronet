'use strict';

const express = require('express');

const createUserStore = require('./store/userStore');
const createFavoritesStore = require('./store/favoritesStore');
const createAuthService = require('./services/authService');
const createAuthRouter = require('./routes/auth');
const createFavoritesRouter = require('./routes/favorites');
const createAuthMiddleware = require('./middleware/authMiddleware');
const createCorsMiddleware = require('./middleware/corsMiddleware');

const ERROR_STATUS = {
  INVALID_EMAIL: 400,
  INVALID_NAME: 400,
  WEAK_PASSWORD: 400,
  EMAIL_TAKEN: 409,
  INVALID_CREDENTIALS: 401,
  INVALID_TOKEN: 401,
  UNAUTHENTICATED: 401,
  INVALID_FAVORITE: 400,
  FAVORITE_EXISTS: 409,
  FAVORITE_NOT_FOUND: 404,
};

function createApp(options = {}) {
  const {
    jwtSecret = process.env.JWT_SECRET || 'dev-only-secret-change-me',
    jwtExpiresIn = process.env.JWT_EXPIRES_IN || '2h',
    store = createUserStore(),
    favoritesStore = createFavoritesStore(),
    allowedOrigins = process.env.CORS_ORIGINS,
  } = options;

  const authService = createAuthService({ store, jwtSecret, jwtExpiresIn });
  const requireAuth = createAuthMiddleware(authService);

  const app = express();
  app.disable('x-powered-by');
  app.use(createCorsMiddleware({ allowedOrigins }));
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  if (process.env.ALLOW_TEST_RESET === 'true') {
    app.post('/api/test/reset', (req, res) => {
      store.reset();
      favoritesStore.reset();
      res.json({ status: 'ok' });
    });
  }

  app.use('/api/auth', createAuthRouter({ authService, requireAuth }));
  app.use('/api/favorites', createFavoritesRouter({ favoritesStore, requireAuth }));

  app.use((req, res) => {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Resource not found.' },
    });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || ERROR_STATUS[err.code] || 500;
    if (status >= 500) {
      console.error('[server error]', err);
    }
    res.status(status).json({
      error: {
        code: err.code || 'INTERNAL_ERROR',
        message:
          status >= 500
            ? 'Something went wrong. Please try again.'
            : err.message || 'Request failed.',
      },
    });
  });

  app.locals.store = store;
  app.locals.favoritesStore = favoritesStore;
  app.locals.authService = authService;
  return app;
}

module.exports = createApp;
