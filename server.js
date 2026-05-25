'use strict';

require('dotenv').config();

const createApp = require('./src/app');

const port = Number(process.env.PORT) || 3000;
const jwtSecret = process.env.JWT_SECRET || 'dev-only-secret-change-me';
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '2h';

if (jwtSecret === 'dev-only-secret-change-me') {
  console.warn(
    '[warn] JWT_SECRET is using a development default. Set JWT_SECRET in your environment for production.'
  );
}

const app = createApp({ jwtSecret, jwtExpiresIn });

app.listen(port, () => {
  console.log(`Aurora API listening on http://localhost:${port}`);
  console.log('UI is served separately by the Angular SPA in ./client (default: http://localhost:4200)');
});
