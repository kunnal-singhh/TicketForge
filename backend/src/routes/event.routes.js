const express = require('express');
const validate = require('../middlewares/validate.middleware');
const { requireRole } = require('../middlewares/auth.middleware');
const {
  createEventSchema,
  updateEventSchema,
  addSeatsSchema,
  searchEventsQuerySchema,
} = require('../validators/event.validator');
const { bookTicketsSchema } = require('../validators/booking.validator');

function createEventRouter({ eventController, bookingController, authenticate }) {
  const router = express.Router();

  router.use(authenticate);

  // /search must be registered before /:id
  router.get('/search', validate(searchEventsQuerySchema, 'query'), eventController.searchEvents);
  router.get('/', eventController.listUpcoming);
  router.get('/:id', eventController.getEvent);

  router.post('/:id/book', validate(bookTicketsSchema), bookingController.bookEvent);

  router.post(
    '/',
    requireRole('ADMIN'),
    validate(createEventSchema),
    eventController.createEvent
  );
  router.put(
    '/:id',
    requireRole('ADMIN'),
    validate(updateEventSchema),
    eventController.updateEvent
  );
  router.delete('/:id', requireRole('ADMIN'), eventController.deleteEvent);
  router.post(
    '/:id/add-seats',
    requireRole('ADMIN'),
    validate(addSeatsSchema),
    eventController.addSeats
  );

  return router;
}

module.exports = createEventRouter;
