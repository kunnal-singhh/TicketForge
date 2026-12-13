const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

function createBookingController(bookingService) {
  return {
    bookEvent: asyncHandler(async (req, res) => {
      const idempotencyKey = req.get('Idempotency-Key');
      const result = await bookingService.bookEvent({
        userId: req.user.id,
        tenantId: req.user.tenantId,
        eventId: req.params.id,
        tickets: req.body.tickets,
        idempotencyKey,
      });
      const statusCode = result.idempotentReplay ? 200 : 201;
      const message = result.idempotentReplay
        ? 'Existing booking returned for Idempotency-Key.'
        : 'Tickets booked successfully.';
      return res
        .status(statusCode)
        .json(new ApiResponse(statusCode, result, message));
    }),

    getMyBookings: asyncHandler(async (req, res) => {
      const bookings = await bookingService.getMyBookings(
        req.user.id,
        req.user.tenantId
      );
      return res
        .status(200)
        .json(new ApiResponse(200, { bookings }, 'Bookings retrieved successfully.'));
    }),

    cancelBooking: asyncHandler(async (req, res) => {
      const result = await bookingService.cancelBooking({
        bookingId: req.params.id,
        userId: req.user.id,
        tenantId: req.user.tenantId,
      });
      return res
        .status(200)
        .json(new ApiResponse(200, result, 'Booking cancelled successfully.'));
    }),
  };
}

module.exports = createBookingController;
