const { Booking } = require('../models/Booking');

function toPlainBooking(doc) {
  if (!doc) return null;

  const isPopulatedEvent =
    doc.eventId && typeof doc.eventId === 'object' && doc.eventId._id;

  let eventId = null;
  if (isPopulatedEvent) {
    eventId = doc.eventId._id.toString();
  } else if (doc.eventId) {
    eventId = doc.eventId.toString();
  }

  return {
    id: doc._id.toString(),
    tenantId: doc.tenantId ? doc.tenantId.toString() : null,
    userId: doc.userId.toString(),
    eventId,
    event: isPopulatedEvent
      ? {
          id: doc.eventId._id.toString(),
          eventCode: doc.eventId.eventCode,
          name: doc.eventId.name,
          venue: doc.eventId.venue,
          category: doc.eventId.category,
          dateTime: doc.eventId.dateTime,
          ticketPrice: doc.eventId.ticketPrice,
          seatsAvailable: doc.eventId.seatsAvailable,
        }
      : null,
    tickets: doc.tickets,
    unitPriceSnapshot: doc.unitPriceSnapshot,
    totalPrice: doc.totalPrice,
    bookedAt: doc.bookedAt,
    status: doc.status,
    cancelledAt: doc.cancelledAt,
    ...(doc.idempotencyKey ? { idempotencyKey: doc.idempotencyKey } : {}),
    createdAt: doc.createdAt,
  };
}

function withTenant(filter, tenantId) {
  return tenantId ? { ...filter, tenantId } : filter;
}

class BookingRepository {
  async create(data, session = null) {
    const docs = await Booking.create([data], { session });
    return toPlainBooking(docs[0]);
  }

  async findById(id, session = null, tenantId = null) {
    const doc = await Booking.findOne(withTenant({ _id: id }, tenantId), null, {
      session,
    }).lean();
    return toPlainBooking(doc);
  }

  async findByIdempotencyKey(userId, idempotencyKey, session = null, tenantId = null) {
    const doc = await Booking.findOne(
      withTenant({ userId, idempotencyKey }, tenantId),
      null,
      { session }
    ).lean();
    return toPlainBooking(doc);
  }

  async countConfirmedByEventId(eventId, tenantId = null) {
    return Booking.countDocuments(
      withTenant({ eventId, status: 'confirmed' }, tenantId)
    );
  }

  async findByUserId(userId, tenantId = null) {
    const docs = await Booking.find(withTenant({ userId }, tenantId))
      .populate(
        'eventId',
        'eventCode name venue category dateTime ticketPrice seatsAvailable'
      )
      .sort({ bookedAt: -1 })
      .lean();
    return docs.map(toPlainBooking);
  }

  async markCancelledIfConfirmed(
    bookingId,
    userId,
    cancelledAt,
    session = null,
    tenantId = null
  ) {
    const doc = await Booking.findOneAndUpdate(
      withTenant({ _id: bookingId, userId, status: 'confirmed' }, tenantId),
      { $set: { status: 'cancelled', cancelledAt } },
      { new: true, session }
    );
    return toPlainBooking(doc);
  }
}

module.exports = BookingRepository;
