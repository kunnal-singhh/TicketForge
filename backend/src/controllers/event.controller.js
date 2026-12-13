const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

function createEventController(eventService) {
  return {
    createEvent: asyncHandler(async (req, res) => {
      const event = await eventService.createEvent(
        req.body,
        req.user.id,
        req.user.tenantId
      );
      return res
        .status(201)
        .json(new ApiResponse(201, { event }, 'Event created successfully.'));
    }),

    listUpcoming: asyncHandler(async (req, res) => {
      const events = await eventService.listUpcomingEvents(req.user.tenantId);
      return res
        .status(200)
        .json(new ApiResponse(200, { events }, 'Upcoming events retrieved.'));
    }),

    getEvent: asyncHandler(async (req, res) => {
      const event = await eventService.getEventById(
        req.params.id,
        req.user.tenantId
      );
      return res
        .status(200)
        .json(new ApiResponse(200, { event }, 'Event retrieved.'));
    }),

    searchEvents: asyncHandler(async (req, res) => {
      const events = await eventService.searchEvents(req.query, req.user.tenantId);
      return res
        .status(200)
        .json(new ApiResponse(200, { events }, 'Events search completed.'));
    }),

    updateEvent: asyncHandler(async (req, res) => {
      const event = await eventService.updateEvent(
        req.params.id,
        req.body,
        req.user.tenantId
      );
      return res
        .status(200)
        .json(new ApiResponse(200, { event }, 'Event updated successfully.'));
    }),

    deleteEvent: asyncHandler(async (req, res) => {
      await eventService.deleteEvent(req.params.id, req.user.tenantId);
      return res
        .status(200)
        .json(new ApiResponse(200, null, 'Event deleted successfully.'));
    }),

    addSeats: asyncHandler(async (req, res) => {
      const event = await eventService.addSeats(
        req.params.id,
        req.body.seats,
        req.user.tenantId
      );
      return res
        .status(200)
        .json(new ApiResponse(200, { event }, 'Seats added successfully.'));
    }),
  };
}

module.exports = createEventController;
