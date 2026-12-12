const ApiError = require('../utils/ApiError');

class EventService {
  constructor({ eventRepository, bookingRepository = null, now = () => new Date() }) {
    this.eventRepository = eventRepository;
    this.bookingRepository = bookingRepository;
    this.now = now;
  }

  async createEvent(payload, adminUserId) {
    const normalizedCode = payload.eventCode.trim().toUpperCase();
    const existing = await this.eventRepository.findByCode(normalizedCode);
    if (existing) {
      throw new ApiError(409, `Event code '${normalizedCode}' already exists.`);
    }

    return this.eventRepository.create({
      eventCode: normalizedCode,
      name: payload.name.trim(),
      venue: payload.venue.trim(),
      category: payload.category.toLowerCase(),
      dateTime: new Date(payload.dateTime),
      ticketPrice: payload.ticketPrice,
      seatsAvailable: payload.seatsAvailable,
      createdBy: adminUserId,
    });
  }

  async listUpcomingEvents() {
    return this.eventRepository.findUpcoming(this.now());
  }

  async getEventById(id) {
    const event = await this.eventRepository.findById(id);
    if (!event) {
      throw new ApiError(404, 'Event not found.');
    }
    return event;
  }

  async searchEvents(query = {}) {
    const minPrice = query.minPrice !== undefined ? Number(query.minPrice) : undefined;
    const maxPrice = query.maxPrice !== undefined ? Number(query.maxPrice) : undefined;
    const startDate = query.startDate ? new Date(query.startDate) : undefined;
    const endDate = query.endDate ? new Date(query.endDate) : undefined;

    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      throw new ApiError(400, 'minPrice cannot exceed maxPrice.');
    }

    if (startDate && endDate && startDate > endDate) {
      throw new ApiError(400, 'startDate cannot be after endDate.');
    }

    return this.eventRepository.search({
      name: query.name ? query.name.trim() : undefined,
      venue: query.venue ? query.venue.trim() : undefined,
      category: query.category ? query.category.trim().toLowerCase() : undefined,
      minPrice,
      maxPrice,
      startDate,
      endDate,
      includePast: Boolean(query.includePast),
      now: this.now(),
    });
  }

  async updateEvent(id, payload) {
    const existingEvent = await this.eventRepository.findById(id);
    if (!existingEvent) {
      throw new ApiError(404, 'Event not found.');
    }

    const updates = { ...payload };
    if (updates.eventCode !== undefined) {
      const normalizedCode = updates.eventCode.trim().toUpperCase();
      const collision = await this.eventRepository.findByCode(normalizedCode);
      if (collision && collision.id !== id) {
        throw new ApiError(409, `Event code '${normalizedCode}' already exists.`);
      }
      updates.eventCode = normalizedCode;
    }

    if (updates.name !== undefined) updates.name = updates.name.trim();
    if (updates.venue !== undefined) updates.venue = updates.venue.trim();
    if (updates.category !== undefined) updates.category = updates.category.toLowerCase();
    if (updates.dateTime !== undefined) updates.dateTime = new Date(updates.dateTime);

    return this.eventRepository.updateById(id, updates);
  }

  async deleteEvent(id) {
    if (this.bookingRepository) {
      const confirmedCount = await this.bookingRepository.countConfirmedByEventId(id);
      if (confirmedCount > 0) {
        throw new ApiError(
          409,
          'Cannot delete an event that has active confirmed bookings.'
        );
      }
    }
    const deleted = await this.eventRepository.deleteById(id);
    if (!deleted) {
      throw new ApiError(404, 'Event not found.');
    }
    return deleted;
  }

  async addSeats(id, seats) {
    const updated = await this.eventRepository.incrementSeats(id, seats);
    if (!updated) {
      throw new ApiError(404, 'Event not found.');
    }
    return updated;
  }
}

module.exports = EventService;
