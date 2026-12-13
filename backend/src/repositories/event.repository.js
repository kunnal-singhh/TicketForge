const { Event } = require('../models/Event');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toPlainEvent(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    eventCode: doc.eventCode,
    name: doc.name,
    venue: doc.venue,
    category: doc.category,
    dateTime: doc.dateTime,
    ticketPrice: doc.ticketPrice,
    seatsAvailable: doc.seatsAvailable,
    createdBy: doc.createdBy ? doc.createdBy.toString() : null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

class EventRepository {
  async findByCode(eventCode) {
    const doc = await Event.findOne({ eventCode: eventCode.trim().toUpperCase() }).lean();
    return toPlainEvent(doc);
  }

  async findById(id, session = null) {
    const doc = await Event.findById(id, null, { session }).lean();
    return toPlainEvent(doc);
  }

  async create(data) {
    const doc = await Event.create(data);
    return toPlainEvent(doc);
  }

  async findUpcoming(now) {
    const docs = await Event.find({ dateTime: { $gt: now } })
      .sort({ dateTime: 1 })
      .lean();
    return docs.map(toPlainEvent);
  }

  async search({
    name,
    venue,
    category,
    minPrice,
    maxPrice,
    startDate,
    endDate,
    includePast = false,
    now,
  }) {
    const filter = {};

    if (name) {
      filter.name = { $regex: escapeRegex(name), $options: 'i' };
    }
    if (venue) {
      filter.venue = { $regex: escapeRegex(venue), $options: 'i' };
    }
    if (category) {
      filter.category = category.toLowerCase();
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.ticketPrice = {};
      if (minPrice !== undefined) filter.ticketPrice.$gte = minPrice;
      if (maxPrice !== undefined) filter.ticketPrice.$lte = maxPrice;
    }

    if (startDate || endDate || !includePast) {
      filter.dateTime = {};
      if (startDate) {
        filter.dateTime.$gte =
          !includePast && now && startDate < now ? now : startDate;
      } else if (!includePast && now) {
        filter.dateTime.$gt = now;
      }
      if (endDate) {
        filter.dateTime.$lte = endDate;
      }
    }

    const docs = await Event.find(filter).sort({ dateTime: 1 }).lean();
    return docs.map(toPlainEvent);
  }

  async updateById(id, updates) {
    const doc = await Event.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    return toPlainEvent(doc);
  }

  async deleteById(id) {
    const doc = await Event.findByIdAndDelete(id);
    return toPlainEvent(doc);
  }

  async incrementSeats(id, seats, session = null) {
    const doc = await Event.findByIdAndUpdate(
      id,
      { $inc: { seatsAvailable: seats } },
      { new: true, runValidators: true, session }
    );
    return toPlainEvent(doc);
  }

  async reserveSeatsIfAvailable(id, tickets, now, session = null) {
    const doc = await Event.findOneAndUpdate(
      {
        _id: id,
        dateTime: { $gt: now },
        seatsAvailable: { $gte: tickets },
      },
      { $inc: { seatsAvailable: -tickets } },
      { new: true, runValidators: true, session }
    );
    return toPlainEvent(doc);
  }
}

module.exports = EventRepository;
