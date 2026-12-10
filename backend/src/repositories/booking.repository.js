const { Booking } = require('../models/Booking');

function toPlainBooking(doc) {
  if (!doc) return null;

  const isPopulatedEvent =
    doc.eventId && typeof doc.eventId === 'object' && doc.eventId._id;

  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    eventId: isPopulatedEvent ? doc.eventId._id.toString() : doc.eventId.toString(),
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
      : undefined,
    tickets: doc.tickets,
    unitPriceSnapshot: doc.unitPriceSnapshot,
    totalPrice: doc.totalPrice,
    bookedAt: doc.bookedAt,
    status: doc.status,
    cancelledAt: doc.cancelledAt,
    createdAt: doc.createdAt,
  };
}

class BookingRepository {
  async create(data, session = null) {
    const docs = await Booking.create([data], { session });
    return toPlainBooking(docs[0]);
  }

  async findById(id, session = null) {
    const doc = await Booking.findById(id, null, { session });
    return toPlainBooking(doc);
  }

  async findByUserId(userId) {
    const docs = await Booking.find({ userId })
      .populate(
        'eventId',
        'eventCode name venue category dateTime ticketPrice seatsAvailable'
      )
      .sort({ bookedAt: -1 });
    return docs.map(toPlainBooking);
  }

  async markCancelledIfConfirmed(bookingId, userId, cancelledAt, session = null) {
    const doc = await Booking.findOneAndUpdate(
      { _id: bookingId, userId, status: 'confirmed' },
      { $set: { status: 'cancelled', cancelledAt } },
      { new: true, session }
    );
    return toPlainBooking(doc);
  }
}

module.exports = BookingRepository;
