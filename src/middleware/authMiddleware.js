'use strict';

function createAuthMiddleware(authService) {
  return function requireAuth(req, res, next) {
    const header = req.get('authorization') || '';
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      return res.status(401).json({
        error: { code: 'UNAUTHENTICATED', message: 'Missing bearer token.' },
      });
    }
    const token = match[1].trim();
    try {
      req.user = authService.verifyToken(token);
      return next();
    } catch (err) {
      return res.status(401).json({
        error: {
          code: err.code || 'INVALID_TOKEN',
          message: err.message || 'Invalid token.',
        },
      });
    }
  };
}

module.exports = createAuthMiddleware;
