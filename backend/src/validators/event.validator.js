const { z } = require('zod');
const { EVENT_CATEGORIES } = require('../models/Event');

const emptyToUndefined = (schema) =>
  z.preprocess((val) => (val === '' ? undefined : val), schema);

const dateSchema = z.coerce
  .date({ invalid_type_error: 'Please provide a valid date and time.' })
  .refine((d) => !Number.isNaN(d.getTime()), 'Please provide a valid date and time.');

const endOfDayDateSchema = z.preprocess((val) => {
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim())) {
    return `${val.trim()}T23:59:59.999Z`;
  }
  return val;
}, dateSchema);

const categorySchema = z.preprocess(
  (val) => (typeof val === 'string' ? val.trim().toLowerCase() : val),
  z.enum(EVENT_CATEGORIES, {
    errorMap: () => ({
      message: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}.`,
    }),
  })
);

const createEventSchema = z.object({
  eventCode: z
    .string({ required_error: 'Event code is required.' })
    .trim()
    .min(2, 'Event code must be at least 2 characters.')
    .max(40, 'Event code must be at most 40 characters.'),
  name: z
    .string({ required_error: 'Event name is required.' })
    .trim()
    .min(2, 'Event name must be at least 2 characters.')
    .max(150, 'Event name must be at most 150 characters.'),
  venue: z
    .string({ required_error: 'Venue is required.' })
    .trim()
    .min(2, 'Venue must be at least 2 characters.')
    .max(150, 'Venue must be at most 150 characters.'),
  category: categorySchema,
  dateTime: dateSchema,
  ticketPrice: z.coerce
    .number({ invalid_type_error: 'Ticket price must be a number.' })
    .finite('Ticket price must be a finite number.')
    .min(0, 'Ticket price cannot be negative.'),
  seatsAvailable: z.coerce
    .number({ invalid_type_error: 'Seats available must be a number.' })
    .int('Seats available must be a whole number.')
    .min(0, 'Seats available cannot be negative.'),
});

const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update.',
  });

const addSeatsSchema = z.object({
  seats: z.coerce
    .number({ invalid_type_error: 'Seats must be a number.' })
    .int('Seats must be a whole number.')
    .min(1, 'Must add at least 1 seat.'),
});

const searchEventsQuerySchema = z.object({
  name: emptyToUndefined(z.string().trim().optional()),
  venue: emptyToUndefined(z.string().trim().optional()),
  category: emptyToUndefined(categorySchema.optional()),
  minPrice: emptyToUndefined(
    z.coerce
      .number({ invalid_type_error: 'minPrice must be a number.' })
      .finite('minPrice must be a finite number.')
      .min(0, 'minPrice cannot be negative.')
      .optional()
  ),
  maxPrice: emptyToUndefined(
    z.coerce
      .number({ invalid_type_error: 'maxPrice must be a number.' })
      .finite('maxPrice must be a finite number.')
      .min(0, 'maxPrice cannot be negative.')
      .optional()
  ),
  startDate: emptyToUndefined(dateSchema.optional()),
  endDate: emptyToUndefined(endOfDayDateSchema.optional()),
  includePast: emptyToUndefined(
    z
      .union([z.boolean(), z.enum(['true', 'false'])])
      .transform((v) => v === true || v === 'true')
      .optional()
  ),
});

module.exports = {
  createEventSchema,
  updateEventSchema,
  addSeatsSchema,
  searchEventsQuerySchema,
};
