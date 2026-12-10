const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

function createBookingController(bookingService) {
  return {
    bookEvent: asyncHandler(async (req, res) => {
      const result = await bookingService.bookEvent({
        userId: req.user.id,
        eventId: req.params.id,
        tickets: req.body.tickets,
      });
      return res
        .status(201)
        .json(new ApiResponse(201, result, 'Tickets booked successfully.'));
    }),

    getMyBookings: asyncHandler(async (req, res) => {
      const bookings = await bookingService.getMyBookings(req.user.id);
      return res
        .status(200)
        .json(new ApiResponse(200, { bookings }, 'Bookings retrieved successfully.'));
    }),

    cancelBooking: asyncHandler(async (req, res) => {
      const result = await bookingService.cancelBooking({
        bookingId: req.params.id,
        userId: req.user.id,
      });
      return res
        .status(200)
        .json(new ApiResponse(200, result, 'Booking cancelled successfully.'));
    }),
  };
}

module.exports = createBookingController;
