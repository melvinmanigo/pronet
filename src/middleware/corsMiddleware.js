'use strict';

function parseOrigins(input) {
  if (!input) return null;
  if (Array.isArray(input)) return input;
  return String(input)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function createCorsMiddleware(options = {}) {
  const allowList = parseOrigins(options.allowedOrigins) || [
    'http://localhost:4200',
    'http://127.0.0.1:4200',
  ];
  const allowAny = allowList.includes('*');

  return function cors(req, res, next) {
    const origin = req.get('origin');
    if (origin && (allowAny || allowList.includes(origin))) {
      res.setHeader('Access-Control-Allow-Origin', allowAny ? '*' : origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader(
        'Access-Control-Allow-Methods',
        'GET, POST, PUT, PATCH, DELETE, OPTIONS'
      );
      res.setHeader('Access-Control-Max-Age', '600');
    }
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    return next();
  };
}

module.exports = createCorsMiddleware;
