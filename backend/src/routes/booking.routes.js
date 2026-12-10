const express = require('express');

function createBookingRouter({ bookingController, authenticate }) {
  const router = express.Router();

  router.use(authenticate);

  router.get('/me', bookingController.getMyBookings);
  router.post('/:id/cancel', bookingController.cancelBooking);

  return router;
}

module.exports = createBookingRouter;
