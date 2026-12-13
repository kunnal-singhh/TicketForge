const ApiError = require('../utils/ApiError');

class BookingService {
  constructor({
    bookingRepository,
    eventRepository,
    transactionManager,
    now = () => new Date(),
  }) {
    this.bookingRepository = bookingRepository;
    this.eventRepository = eventRepository;
    this.transactionManager = transactionManager;
    this.now = now;
  }

  async bookEvent({ userId, tenantId = null, eventId, tickets, idempotencyKey }) {
    const currentTime = this.now();
    const normalizedKey =
      typeof idempotencyKey === 'string' && idempotencyKey.trim()
        ? idempotencyKey.trim()
        : undefined;

    return this.transactionManager.runInTransaction(async (session) => {
      if (normalizedKey) {
        const existing = tenantId
          ? await this.bookingRepository.findByIdempotencyKey(
              userId,
              normalizedKey,
              session,
              tenantId
            )
          : await this.bookingRepository.findByIdempotencyKey(
              userId,
              normalizedKey,
              session
            );
        if (existing) {
          if (existing.eventId !== eventId || existing.tickets !== tickets) {
            throw new ApiError(
              409,
              'Idempotency-Key was already used with different booking parameters.'
            );
          }
          const event = tenantId
            ? await this.eventRepository.findById(eventId, session, tenantId)
            : await this.eventRepository.findById(eventId, session);
          return {
            booking: existing,
            seatsRemaining: event ? event.seatsAvailable : null,
            idempotentReplay: true,
          };
        }
      }

      const updatedEvent = tenantId
        ? await this.eventRepository.reserveSeatsIfAvailable(
            eventId,
            tickets,
            currentTime,
            session,
            tenantId
          )
        : await this.eventRepository.reserveSeatsIfAvailable(
            eventId,
            tickets,
            currentTime,
            session
          );

      if (!updatedEvent) {
        const event = tenantId
          ? await this.eventRepository.findById(eventId, session, tenantId)
          : await this.eventRepository.findById(eventId, session);
        if (!event) {
          throw new ApiError(404, 'Event not found.');
        }
        if (new Date(event.dateTime) <= currentTime) {
          throw new ApiError(
            400,
            'Cannot book tickets for an event that has already started or passed.'
          );
        }
        throw new ApiError(
          409,
          `Not enough seats available. Only ${event.seatsAvailable} seat(s) remaining.`
        );
      }

      const unitPriceSnapshot = updatedEvent.ticketPrice;
      const totalPrice = Number((unitPriceSnapshot * tickets).toFixed(2));

      const booking = await this.bookingRepository.create(
        {
          ...(tenantId ? { tenantId } : {}),
          userId,
          eventId,
          tickets,
          unitPriceSnapshot,
          totalPrice,
          bookedAt: currentTime,
          status: 'confirmed',
          ...(normalizedKey ? { idempotencyKey: normalizedKey } : {}),
        },
        session
      );

      return {
        booking,
        seatsRemaining: updatedEvent.seatsAvailable,
      };
    });
  }

  async getMyBookings(userId, tenantId = null) {
    return tenantId
      ? this.bookingRepository.findByUserId(userId, tenantId)
      : this.bookingRepository.findByUserId(userId);
  }

  async cancelBooking({ bookingId, userId, tenantId = null }) {
    const currentTime = this.now();

    return this.transactionManager.runInTransaction(async (session) => {
      const booking = tenantId
        ? await this.bookingRepository.findById(bookingId, session, tenantId)
        : await this.bookingRepository.findById(bookingId, session);
      if (!booking) {
        throw new ApiError(404, 'Booking not found.');
      }
      if (booking.userId !== userId) {
        throw new ApiError(403, 'You can only cancel your own bookings.');
      }
      if (booking.status === 'cancelled') {
        throw new ApiError(409, 'Booking has already been cancelled.');
      }

      const event = tenantId
        ? await this.eventRepository.findById(booking.eventId, session, tenantId)
        : await this.eventRepository.findById(booking.eventId, session);
      if (!event) {
        throw new ApiError(404, 'Associated event no longer exists.');
      }
      if (new Date(event.dateTime) <= currentTime) {
        throw new ApiError(
          400,
          'Cannot cancel a booking after the event has started.'
        );
      }

      const cancelledBooking = tenantId
        ? await this.bookingRepository.markCancelledIfConfirmed(
            bookingId,
            userId,
            currentTime,
            session,
            tenantId
          )
        : await this.bookingRepository.markCancelledIfConfirmed(
            bookingId,
            userId,
            currentTime,
            session
          );

      if (!cancelledBooking) {
        throw new ApiError(409, 'Booking has already been cancelled.');
      }

      const updatedEvent = tenantId
        ? await this.eventRepository.incrementSeats(
            booking.eventId,
            booking.tickets,
            session,
            tenantId
          )
        : await this.eventRepository.incrementSeats(
            booking.eventId,
            booking.tickets,
            session
          );

      return {
        booking: cancelledBooking,
        seatsRemaining: updatedEvent ? updatedEvent.seatsAvailable : null,
      };
    });
  }
}

module.exports = BookingService;
