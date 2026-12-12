const BookingService = require('../../src/services/booking.service');

describe('BookingService (Unit)', () => {
  let bookingRepository;
  let eventRepository;
  let transactionManager;
  let bookingService;
  let fixedNow;

  beforeEach(() => {
    fixedNow = new Date('2026-06-01T12:00:00.000Z');
    bookingRepository = {
      create: jest.fn(),
      findByUserId: jest.fn(),
      findById: jest.fn(),
      findByIdempotencyKey: jest.fn().mockResolvedValue(null),
      markCancelledIfConfirmed: jest.fn(),
    };
    eventRepository = {
      findById: jest.fn(),
      reserveSeatsIfAvailable: jest.fn(),
      incrementSeats: jest.fn(),
    };
    transactionManager = {
      runInTransaction: jest.fn(async (work) => work('mock-session')),
    };
    bookingService = new BookingService({
      bookingRepository,
      eventRepository,
      transactionManager,
      now: () => fixedNow,
    });
  });

  describe('bookEvent', () => {
    it('atomically reserves seats, snapshots totalPrice, and creates confirmed booking', async () => {
      eventRepository.reserveSeatsIfAvailable.mockResolvedValue({
        id: 'evt-1',
        name: 'Rock Night',
        ticketPrice: 49.5,
        seatsAvailable: 8,
        dateTime: new Date('2026-07-01T19:00:00.000Z'),
      });
      bookingRepository.create.mockResolvedValue({
        id: 'bkg-1',
        userId: 'user-1',
        eventId: 'evt-1',
        tickets: 2,
        unitPriceSnapshot: 49.5,
        totalPrice: 99,
        status: 'confirmed',
        bookedAt: fixedNow,
      });

      const result = await bookingService.bookEvent({
        userId: 'user-1',
        eventId: 'evt-1',
        tickets: 2,
      });

      expect(transactionManager.runInTransaction).toHaveBeenCalledTimes(1);
      expect(eventRepository.reserveSeatsIfAvailable).toHaveBeenCalledWith(
        'evt-1',
        2,
        fixedNow,
        'mock-session'
      );
      expect(bookingRepository.create).toHaveBeenCalledWith(
        {
          userId: 'user-1',
          eventId: 'evt-1',
          tickets: 2,
          unitPriceSnapshot: 49.5,
          totalPrice: 99,
          bookedAt: fixedNow,
          status: 'confirmed',
        },
        'mock-session'
      );
      expect(result.booking.totalPrice).toBe(99);
      expect(result.seatsRemaining).toBe(8);
    });

    it('returns existing booking without re-deducting seats on Idempotency-Key replay', async () => {
      const existingBooking = {
        id: 'bkg-existing',
        userId: 'user-1',
        eventId: 'evt-1',
        tickets: 2,
        unitPriceSnapshot: 49.5,
        totalPrice: 99,
        status: 'confirmed',
        idempotencyKey: 'req-abc-123',
      };
      bookingRepository.findByIdempotencyKey.mockResolvedValue(existingBooking);
      eventRepository.findById.mockResolvedValue({
        id: 'evt-1',
        seatsAvailable: 8,
      });

      const result = await bookingService.bookEvent({
        userId: 'user-1',
        eventId: 'evt-1',
        tickets: 2,
        idempotencyKey: 'req-abc-123',
      });

      expect(eventRepository.reserveSeatsIfAvailable).not.toHaveBeenCalled();
      expect(bookingRepository.create).not.toHaveBeenCalled();
      expect(result.idempotentReplay).toBe(true);
      expect(result.booking.id).toBe('bkg-existing');
      expect(result.seatsRemaining).toBe(8);
    });

    it('throws 409 when Idempotency-Key is reused with different booking parameters', async () => {
      bookingRepository.findByIdempotencyKey.mockResolvedValue({
        id: 'bkg-existing',
        userId: 'user-1',
        eventId: 'evt-1',
        tickets: 2,
      });

      await expect(
        bookingService.bookEvent({
          userId: 'user-1',
          eventId: 'evt-1',
          tickets: 5,
          idempotencyKey: 'req-abc-123',
        })
      ).rejects.toMatchObject({ statusCode: 409 });

      expect(eventRepository.reserveSeatsIfAvailable).not.toHaveBeenCalled();
    });

    it('throws 404 when event does not exist', async () => {
      eventRepository.reserveSeatsIfAvailable.mockResolvedValue(null);
      eventRepository.findById.mockResolvedValue(null);

      await expect(
        bookingService.bookEvent({ userId: 'user-1', eventId: 'missing', tickets: 1 })
      ).rejects.toMatchObject({ statusCode: 404 });

      expect(bookingRepository.create).not.toHaveBeenCalled();
    });

    it('throws 400 when event dateTime has already passed', async () => {
      eventRepository.reserveSeatsIfAvailable.mockResolvedValue(null);
      eventRepository.findById.mockResolvedValue({
        id: 'evt-past',
        dateTime: new Date('2026-05-01T12:00:00.000Z'),
        seatsAvailable: 20,
      });

      await expect(
        bookingService.bookEvent({ userId: 'user-1', eventId: 'evt-past', tickets: 1 })
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(bookingRepository.create).not.toHaveBeenCalled();
    });

    it('throws 409 when requested tickets exceed seatsAvailable', async () => {
      eventRepository.reserveSeatsIfAvailable.mockResolvedValue(null);
      eventRepository.findById.mockResolvedValue({
        id: 'evt-1',
        dateTime: new Date('2026-07-01T12:00:00.000Z'),
        seatsAvailable: 1,
      });

      await expect(
        bookingService.bookEvent({ userId: 'user-1', eventId: 'evt-1', tickets: 3 })
      ).rejects.toMatchObject({ statusCode: 409 });

      expect(bookingRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('getMyBookings', () => {
    it('returns bookings belonging to the user', async () => {
      const bookings = [{ id: 'bkg-1', tickets: 2 }];
      bookingRepository.findByUserId.mockResolvedValue(bookings);

      const result = await bookingService.getMyBookings('user-1');

      expect(bookingRepository.findByUserId).toHaveBeenCalledWith('user-1');
      expect(result).toEqual(bookings);
    });
  });

  describe('cancelBooking', () => {
    it('marks confirmed booking as cancelled and restores seats atomically', async () => {
      bookingRepository.findById.mockResolvedValue({
        id: 'bkg-1',
        userId: 'user-1',
        eventId: 'evt-1',
        tickets: 3,
        status: 'confirmed',
      });
      eventRepository.findById.mockResolvedValue({
        id: 'evt-1',
        dateTime: new Date('2026-07-01T12:00:00.000Z'),
      });
      bookingRepository.markCancelledIfConfirmed.mockResolvedValue({
        id: 'bkg-1',
        userId: 'user-1',
        eventId: 'evt-1',
        tickets: 3,
        status: 'cancelled',
        cancelledAt: fixedNow,
      });
      eventRepository.incrementSeats.mockResolvedValue({
        id: 'evt-1',
        seatsAvailable: 13,
      });

      const result = await bookingService.cancelBooking({
        bookingId: 'bkg-1',
        userId: 'user-1',
      });

      expect(bookingRepository.markCancelledIfConfirmed).toHaveBeenCalledWith(
        'bkg-1',
        'user-1',
        fixedNow,
        'mock-session'
      );
      expect(eventRepository.incrementSeats).toHaveBeenCalledWith(
        'evt-1',
        3,
        'mock-session'
      );
      expect(result.booking.status).toBe('cancelled');
      expect(result.seatsRemaining).toBe(13);
    });

    it('throws 403 when a different user attempts to cancel the booking', async () => {
      bookingRepository.findById.mockResolvedValue({
        id: 'bkg-1',
        userId: 'owner-1',
        eventId: 'evt-1',
        tickets: 2,
        status: 'confirmed',
      });

      await expect(
        bookingService.cancelBooking({ bookingId: 'bkg-1', userId: 'other-user' })
      ).rejects.toMatchObject({ statusCode: 403 });

      expect(eventRepository.incrementSeats).not.toHaveBeenCalled();
    });

    it('throws 409 when booking is already cancelled (double-cancellation guard)', async () => {
      bookingRepository.findById.mockResolvedValue({
        id: 'bkg-1',
        userId: 'user-1',
        eventId: 'evt-1',
        tickets: 2,
        status: 'cancelled',
      });

      await expect(
        bookingService.cancelBooking({ bookingId: 'bkg-1', userId: 'user-1' })
      ).rejects.toMatchObject({ statusCode: 409 });

      expect(eventRepository.incrementSeats).not.toHaveBeenCalled();
    });

    it('throws 400 when attempting to cancel after event has started', async () => {
      bookingRepository.findById.mockResolvedValue({
        id: 'bkg-1',
        userId: 'user-1',
        eventId: 'evt-past',
        tickets: 2,
        status: 'confirmed',
      });
      eventRepository.findById.mockResolvedValue({
        id: 'evt-past',
        dateTime: new Date('2026-05-01T12:00:00.000Z'),
      });

      await expect(
        bookingService.cancelBooking({ bookingId: 'bkg-1', userId: 'user-1' })
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(bookingRepository.markCancelledIfConfirmed).not.toHaveBeenCalled();
      expect(eventRepository.incrementSeats).not.toHaveBeenCalled();
    });
  });
});
