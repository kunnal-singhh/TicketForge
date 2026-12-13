const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

const env = require('./config/env');
const TenantRepository = require('./repositories/tenant.repository');
const UserRepository = require('./repositories/user.repository');
const EventRepository = require('./repositories/event.repository');
const BookingRepository = require('./repositories/booking.repository');
const TransactionManager = require('./repositories/transaction.manager');
const PasswordService = require('./services/password.service');
const TokenService = require('./services/token.service');
const AuthService = require('./services/auth.service');
const EventService = require('./services/event.service');
const BookingService = require('./services/booking.service');
const createAuthController = require('./controllers/auth.controller');
const createEventController = require('./controllers/event.controller');
const createBookingController = require('./controllers/booking.controller');
const { createAuthMiddleware } = require('./middlewares/auth.middleware');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const createApiRouter = require('./routes');

function createApp(overrides = {}) {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json());

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.nodeEnv === 'test',
  });
  app.use('/api', apiLimiter);

  // Composition root with Dependency Injection
  const tenantRepository = overrides.tenantRepository || new TenantRepository();
  const userRepository = overrides.userRepository || new UserRepository();
  const eventRepository = overrides.eventRepository || new EventRepository();
  const bookingRepository = overrides.bookingRepository || new BookingRepository();
  const transactionManager = overrides.transactionManager || new TransactionManager();
  const passwordService = overrides.passwordService || new PasswordService();
  const tokenService =
    overrides.tokenService ||
    new TokenService({ secret: env.jwtSecret, expiresIn: env.jwtExpiresIn });

  const authService =
    overrides.authService ||
    new AuthService({
      userRepository,
      tenantRepository,
      passwordService,
      tokenService,
    });
  const eventService =
    overrides.eventService ||
    new EventService({ eventRepository, bookingRepository });
  const bookingService =
    overrides.bookingService ||
    new BookingService({ bookingRepository, eventRepository, transactionManager });

  const authController = createAuthController(authService);
  const eventController = createEventController(eventService);
  const bookingController = createBookingController(bookingService);
  const authenticate = createAuthMiddleware({ tokenService, userRepository });

  app.use(
    '/api',
    createApiRouter({ authController, eventController, bookingController, authenticate })
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
