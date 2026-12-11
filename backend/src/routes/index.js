const express = require('express');
const createAuthRouter = require('./auth.routes');
const createEventRouter = require('./event.routes');
const createBookingRouter = require('./booking.routes');

function createApiRouter({
  authController,
  eventController,
  bookingController,
  authenticate,
}) {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    res.status(200).json({ success: true, message: 'Ticket Forge API is healthy.' });
  });

  router.use('/auth', createAuthRouter({ authController, authenticate }));
  router.use('/events', createEventRouter({ eventController, bookingController, authenticate }));
  router.use('/bookings', createBookingRouter({ bookingController, authenticate }));

  return router;
}

module.exports = createApiRouter;
