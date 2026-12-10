const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const env = require('./config/env');
const UserRepository = require('./repositories/user.repository');
const EventRepository = require('./repositories/event.repository');
const PasswordService = require('./services/password.service');
const TokenService = require('./services/token.service');
const AuthService = require('./services/auth.service');
const EventService = require('./services/event.service');
const createAuthController = require('./controllers/auth.controller');
const createEventController = require('./controllers/event.controller');
const { createAuthMiddleware } = require('./middlewares/auth.middleware');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const createApiRouter = require('./routes');

function createApp(overrides = {}) {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json());

  // Composition root with Dependency Injection
  const userRepository = overrides.userRepository || new UserRepository();
  const eventRepository = overrides.eventRepository || new EventRepository();
  const passwordService = overrides.passwordService || new PasswordService();
  const tokenService =
    overrides.tokenService ||
    new TokenService({ secret: env.jwtSecret, expiresIn: env.jwtExpiresIn });

  const authService =
    overrides.authService ||
    new AuthService({ userRepository, passwordService, tokenService });
  const eventService =
    overrides.eventService ||
    new EventService({ eventRepository });

  const authController = createAuthController(authService);
  const eventController = createEventController(eventService);
  const authenticate = createAuthMiddleware({ tokenService, userRepository });

  app.use('/api', createApiRouter({ authController, eventController, authenticate }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
