const { searchEventsQuerySchema, createEventSchema, addSeatsSchema } = require('../../src/validators/event.validator');

describe('Event Validators (Unit)', () => {
  it('treats empty query strings as undefined and normalizes category case', () => {
    const parsed = searchEventsQuerySchema.parse({
      name: '',
      venue: 'Arena',
      category: 'CONCERT',
      minPrice: '',
      maxPrice: '150',
      startDate: '',
    });

    expect(parsed).toEqual({
      name: undefined,
      venue: 'Arena',
      category: 'concert',
      minPrice: undefined,
      maxPrice: 150,
      startDate: undefined,
    });
  });

  it('rejects fractional seats in addSeatsSchema', () => {
    const result = addSeatsSchema.safeParse({ seats: 2.5 });
    expect(result.success).toBe(false);
  });

  it('rejects negative seatsAvailable in createEventSchema', () => {
    const result = createEventSchema.safeParse({
      eventCode: 'EVT-1',
      name: 'Test Show',
      venue: 'Hall',
      category: 'concert',
      dateTime: '2026-09-01T18:00:00.000Z',
      ticketPrice: 50,
      seatsAvailable: -1,
    });
    expect(result.success).toBe(false);
  });

  it('expands date-only endDate YYYY-MM-DD to end of day (23:59:59.999Z)', () => {
    const parsed = searchEventsQuerySchema.parse({ endDate: '2026-12-21' });
    expect(parsed.endDate.toISOString()).toBe('2026-12-21T23:59:59.999Z');
  });

  it('rejects non-finite prices like Infinity', () => {
    expect(searchEventsQuerySchema.safeParse({ maxPrice: 'Infinity' }).success).toBe(false);
    expect(
      createEventSchema.safeParse({
        eventCode: 'EVT-INF',
        name: 'Infinite Show',
        venue: 'Hall',
        category: 'concert',
        dateTime: '2026-09-01T18:00:00.000Z',
        ticketPrice: Infinity,
        seatsAvailable: 10,
      }).success
    ).toBe(false);
  });
});
