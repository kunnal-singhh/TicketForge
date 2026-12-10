const { bookTicketsSchema } = require('../../src/validators/booking.validator');

describe('Booking Validators (Unit)', () => {
  it('accepts positive whole number tickets', () => {
    const parsed = bookTicketsSchema.parse({ tickets: 3 });
    expect(parsed).toEqual({ tickets: 3 });
  });

  it('rejects 0, negative, fractional, and non-numeric tickets', () => {
    expect(bookTicketsSchema.safeParse({ tickets: 0 }).success).toBe(false);
    expect(bookTicketsSchema.safeParse({ tickets: -2 }).success).toBe(false);
    expect(bookTicketsSchema.safeParse({ tickets: 1.5 }).success).toBe(false);
    expect(bookTicketsSchema.safeParse({ tickets: '2' }).success).toBe(false);
  });
});
