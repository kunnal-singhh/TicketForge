const EventService = require('../../src/services/event.service');

describe('EventService (Unit)', () => {
  let eventRepository;
  let bookingRepository;
  let eventService;
  let fixedNow;

  beforeEach(() => {
    fixedNow = new Date('2026-06-01T12:00:00.000Z');
    eventRepository = {
      findByCode: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      findUpcoming: jest.fn(),
      search: jest.fn(),
      updateById: jest.fn(),
      deleteById: jest.fn(),
      incrementSeats: jest.fn(),
    };
    bookingRepository = {
      countConfirmedByEventId: jest.fn().mockResolvedValue(0),
    };
    eventService = new EventService({
      eventRepository,
      bookingRepository,
      now: () => fixedNow,
    });
  });

  describe('createEvent', () => {
    it('normalizes eventCode to uppercase and creates event when code is unique', async () => {
      eventRepository.findByCode.mockResolvedValue(null);
      eventRepository.create.mockResolvedValue({
        id: 'evt-1',
        eventCode: 'ROCK2026',
        name: 'Rock Night',
        venue: 'Arena A',
        category: 'concert',
        dateTime: new Date('2026-07-01T19:00:00.000Z'),
        ticketPrice: 50,
        seatsAvailable: 100,
      });

      const created = await eventService.createEvent(
        {
          eventCode: 'rock2026',
          name: 'Rock Night',
          venue: 'Arena A',
          category: 'concert',
          dateTime: '2026-07-01T19:00:00.000Z',
          ticketPrice: 50,
          seatsAvailable: 100,
        },
        'admin-1'
      );

      expect(eventRepository.findByCode).toHaveBeenCalledWith('ROCK2026');
      expect(eventRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          eventCode: 'ROCK2026',
          createdBy: 'admin-1',
        })
      );
      expect(created.eventCode).toBe('ROCK2026');
    });

    it('throws 409 Conflict when eventCode already exists', async () => {
      eventRepository.findByCode.mockResolvedValue({
        id: 'evt-existing',
        eventCode: 'ROCK2026',
      });

      await expect(
        eventService.createEvent(
          {
            eventCode: 'rock2026',
            name: 'Duplicate Event',
            venue: 'Arena B',
            category: 'concert',
            dateTime: '2026-08-01T19:00:00.000Z',
            ticketPrice: 60,
            seatsAvailable: 50,
          },
          'admin-1'
        )
      ).rejects.toMatchObject({ statusCode: 409 });

      expect(eventRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('listUpcomingEvents', () => {
    it('queries upcoming events using current timestamp', async () => {
      const mockEvents = [{ id: 'evt-1', name: 'Future Fest' }];
      eventRepository.findUpcoming.mockResolvedValue(mockEvents);

      const result = await eventService.listUpcomingEvents();

      expect(eventRepository.findUpcoming).toHaveBeenCalledWith(fixedNow);
      expect(result).toEqual(mockEvents);
    });
  });

  describe('searchEvents', () => {
    it('passes normalized search filters and current time to repository', async () => {
      eventRepository.search.mockResolvedValue([]);

      await eventService.searchEvents({
        name: 'Rock',
        venue: 'Arena',
        category: 'CONCERT',
        minPrice: 20,
        maxPrice: 100,
        startDate: '2026-06-10T00:00:00.000Z',
        endDate: '2026-07-10T00:00:00.000Z',
      });

      expect(eventRepository.search).toHaveBeenCalledWith({
        name: 'Rock',
        venue: 'Arena',
        category: 'concert',
        minPrice: 20,
        maxPrice: 100,
        startDate: new Date('2026-06-10T00:00:00.000Z'),
        endDate: new Date('2026-07-10T00:00:00.000Z'),
        includePast: false,
        now: fixedNow,
      });
    });

    it('throws 400 when minPrice exceeds maxPrice', async () => {
      await expect(
        eventService.searchEvents({ minPrice: 200, maxPrice: 50 })
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('throws 400 when startDate is after endDate', async () => {
      await expect(
        eventService.searchEvents({
          startDate: '2026-08-01T00:00:00.000Z',
          endDate: '2026-07-01T00:00:00.000Z',
        })
      ).rejects.toMatchObject({ statusCode: 400 });
    });
  });

  describe('updateEvent', () => {
    it('rejects updating eventCode to another existing event code with 409', async () => {
      eventRepository.findById.mockResolvedValue({
        id: 'evt-1',
        eventCode: 'CODE1',
      });
      eventRepository.findByCode.mockResolvedValue({
        id: 'evt-2',
        eventCode: 'CODE2',
      });

      await expect(
        eventService.updateEvent('evt-1', { eventCode: 'code2' })
      ).rejects.toMatchObject({ statusCode: 409 });

      expect(eventRepository.updateById).not.toHaveBeenCalled();
    });

    it('allows updating event while keeping its own eventCode', async () => {
      eventRepository.findById.mockResolvedValue({
        id: 'evt-1',
        eventCode: 'CODE1',
      });
      eventRepository.findByCode.mockResolvedValue({
        id: 'evt-1',
        eventCode: 'CODE1',
      });
      eventRepository.updateById.mockResolvedValue({
        id: 'evt-1',
        eventCode: 'CODE1',
        name: 'Updated Name',
      });

      const updated = await eventService.updateEvent('evt-1', {
        eventCode: 'code1',
        name: 'Updated Name',
      });

      expect(eventRepository.updateById).toHaveBeenCalledWith('evt-1', {
        eventCode: 'CODE1',
        name: 'Updated Name',
      });
      expect(updated.name).toBe('Updated Name');
    });

    it('throws 404 when event does not exist', async () => {
      eventRepository.findById.mockResolvedValue(null);

      await expect(
        eventService.updateEvent('missing-id', { name: 'Nope' })
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('deleteEvent', () => {
    it('throws 404 when event to delete does not exist', async () => {
      eventRepository.deleteById.mockResolvedValue(null);

      await expect(eventService.deleteEvent('missing-id')).rejects.toMatchObject({
        statusCode: 404,
      });
    });

    it('deletes existing event and returns deleted record', async () => {
      eventRepository.deleteById.mockResolvedValue({ id: 'evt-1', eventCode: 'CODE1' });

      const result = await eventService.deleteEvent('evt-1');
      expect(result.id).toBe('evt-1');
    });

    it('throws 409 Conflict when deleting an event with confirmed bookings', async () => {
      bookingRepository.countConfirmedByEventId.mockResolvedValue(2);

      await expect(eventService.deleteEvent('evt-1')).rejects.toMatchObject({
        statusCode: 409,
      });

      expect(eventRepository.deleteById).not.toHaveBeenCalled();
    });
  });

  describe('addSeats', () => {
    it('atomically increments seatsAvailable for existing event', async () => {
      eventRepository.incrementSeats.mockResolvedValue({
        id: 'evt-1',
        seatsAvailable: 75,
      });

      const updated = await eventService.addSeats('evt-1', 50);

      expect(eventRepository.incrementSeats).toHaveBeenCalledWith('evt-1', 50);
      expect(updated.seatsAvailable).toBe(75);
    });

    it('throws 404 when adding seats to missing event', async () => {
      eventRepository.incrementSeats.mockResolvedValue(null);

      await expect(eventService.addSeats('missing-id', 25)).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });
});
