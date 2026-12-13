const { Event } = require('../models/Event');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toPlainEvent(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    tenantId: doc.tenantId ? doc.tenantId.toString() : null,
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

function withTenant(filter, tenantId) {
  return tenantId ? { ...filter, tenantId } : filter;
}

class EventRepository {
  async findByCode(eventCode, tenantId = null) {
    const doc = await Event.findOne(
      withTenant({ eventCode: eventCode.trim().toUpperCase() }, tenantId)
    ).lean();
    return toPlainEvent(doc);
  }

  async findById(id, session = null, tenantId = null) {
    const doc = await Event.findOne(withTenant({ _id: id }, tenantId), null, {
      session,
    }).lean();
    return toPlainEvent(doc);
  }

  async create(data) {
    const doc = await Event.create(data);
    return toPlainEvent(doc);
  }

  async findUpcoming(now, tenantId = null) {
    const docs = await Event.find(withTenant({ dateTime: { $gt: now } }, tenantId))
      .sort({ dateTime: 1 })
      .lean();
    return docs.map(toPlainEvent);
  }

  async search({
    tenantId = null,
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
    const filter = withTenant({}, tenantId);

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

  async updateById(id, updates, tenantId = null) {
    const doc = await Event.findOneAndUpdate(
      withTenant({ _id: id }, tenantId),
      { $set: updates },
      { new: true, runValidators: true }
    );
    return toPlainEvent(doc);
  }

  async deleteById(id, tenantId = null) {
    const doc = await Event.findOneAndDelete(withTenant({ _id: id }, tenantId));
    return toPlainEvent(doc);
  }

  async incrementSeats(id, seats, session = null, tenantId = null) {
    const doc = await Event.findOneAndUpdate(
      withTenant({ _id: id }, tenantId),
      { $inc: { seatsAvailable: seats } },
      { new: true, runValidators: true, session }
    );
    return toPlainEvent(doc);
  }

  async reserveSeatsIfAvailable(id, tickets, now, session = null, tenantId = null) {
    const doc = await Event.findOneAndUpdate(
      withTenant(
        {
          _id: id,
          dateTime: { $gt: now },
          seatsAvailable: { $gte: tickets },
        },
        tenantId
      ),
      { $inc: { seatsAvailable: -tickets } },
      { new: true, runValidators: true, session }
    );
    return toPlainEvent(doc);
  }
}

module.exports = EventRepository;
