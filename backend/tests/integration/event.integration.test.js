const request = require('supertest');
const createApp = require('../../src/app');
const env = require('../../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../../src/config/database');
const { Tenant } = require('../../src/models/Tenant');
const { User } = require('../../src/models/User');
const { Event } = require('../../src/models/Event');

describe('Events API (Integration)', () => {
  let app;
  let adminToken;
  let userToken;
  let tenantId;

  async function registerAndLogin({ name, email, password, role = 'USER' }) {
    await request(app).post('/api/auth/register').send({ name, email, password });
    if (role === 'ADMIN') {
      await User.updateOne({ email: email.toLowerCase() }, { $set: { role: 'ADMIN' } });
    }
    const loginRes = await request(app).post('/api/auth/login').send({ email, password });
    return loginRes.body.data;
  }

  beforeAll(async () => {
    await connectDatabase(env.mongodbTestUri);
    await Event.syncIndexes();
    app = createApp();
  });

  beforeEach(async () => {
    await Event.deleteMany({});
    await User.deleteMany({});
    await Tenant.deleteMany({});

    const adminData = await registerAndLogin({
      name: 'Admin User',
      email: 'admin@ticketforge.dev',
      password: 'Password123!',
      role: 'ADMIN',
    });
    adminToken = adminData.token;
    tenantId = adminData.user.tenantId;

    userToken = (
      await registerAndLogin({
        name: 'Regular User',
        email: 'user@ticketforge.dev',
        password: 'Password123!',
        role: 'USER',
      })
    ).token;
  });

  afterAll(async () => {
    await Event.deleteMany({});
    await User.deleteMany({});
    await Tenant.deleteMany({});
    await disconnectDatabase();
  });

  const futureDate = (daysAhead) =>
    new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

  const pastDate = (daysAgo) =>
    new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

  describe('POST /api/events', () => {
    it('allows ADMIN to create an event and enforces unique eventCode', async () => {
      const payload = {
        eventCode: 'conf-2026',
        name: 'JS Summit 2026',
        venue: 'Bengaluru Convention Center',
        category: 'conference',
        dateTime: futureDate(10),
        ticketPrice: 99.5,
        seatsAvailable: 200,
      };

      const createRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      expect(createRes.status).toBe(201);
      expect(createRes.body.data.event.eventCode).toBe('CONF-2026');

      const dupRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...payload, name: 'Another Summit' });

      expect(dupRes.status).toBe(409);
    });

    it('rejects non-admin USER with 403 Forbidden', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'USER-1',
          name: 'Unauthorized Event',
          venue: 'Club',
          category: 'concert',
          dateTime: futureDate(5),
          ticketPrice: 20,
          seatsAvailable: 10,
        });

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/events & GET /api/events/search', () => {
    beforeEach(async () => {
      await Event.create([
        {
          tenantId,
          eventCode: 'PAST-01',
          name: 'Past Concert',
          venue: 'Old Hall',
          category: 'concert',
          dateTime: pastDate(2),
          ticketPrice: 40,
          seatsAvailable: 50,
        },
        {
          tenantId,
          eventCode: 'ROCK-01',
          name: 'Indie Rock Live',
          venue: 'Metro Arena',
          category: 'concert',
          dateTime: futureDate(5),
          ticketPrice: 45,
          seatsAvailable: 120,
        },
        {
          tenantId,
          eventCode: 'TECH-01',
          name: 'Cloud Native Conf',
          venue: 'Tech Park',
          category: 'conference',
          dateTime: futureDate(20),
          ticketPrice: 180,
          seatsAvailable: 300,
        },
      ]);
    });

    it('GET /api/events returns only upcoming events sorted by dateTime', async () => {
      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.events).toHaveLength(2);
      expect(res.body.data.events.map((e) => e.eventCode)).toEqual(['ROCK-01', 'TECH-01']);
    });

    it('GET /api/events/search filters by name, venue, category, date range, and price range', async () => {
      const byCategoryAndPrice = await request(app)
        .get('/api/events/search?category=concert&maxPrice=60')
        .set('Authorization', `Bearer ${userToken}`);

      expect(byCategoryAndPrice.status).toBe(200);
      expect(byCategoryAndPrice.body.data.events).toHaveLength(1);
      expect(byCategoryAndPrice.body.data.events[0].eventCode).toBe('ROCK-01');

      const byVenueAndDate = await request(app)
        .get(
          `/api/events/search?venue=tech&startDate=${encodeURIComponent(
            futureDate(15)
          )}&endDate=${encodeURIComponent(futureDate(25))}`
        )
        .set('Authorization', `Bearer ${userToken}`);

      expect(byVenueAndDate.status).toBe(200);
      expect(byVenueAndDate.body.data.events).toHaveLength(1);
      expect(byVenueAndDate.body.data.events[0].eventCode).toBe('TECH-01');
    });

    it('includes events on date-only endDate and rejects Infinity price filters', async () => {
      const targetDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);

      const sameDayRes = await request(app)
        .get(`/api/events/search?endDate=${targetDate}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(sameDayRes.status).toBe(200);
      expect(sameDayRes.body.data.events.some((e) => e.eventCode === 'ROCK-01')).toBe(true);

      const infRes = await request(app)
        .get('/api/events/search?maxPrice=Infinity')
        .set('Authorization', `Bearer ${userToken}`);
      expect(infRes.status).toBe(400);
    });
  });

  describe('PUT /api/events/:id, POST /api/events/:id/add-seats & DELETE /api/events/:id', () => {
    let eventOne;
    let eventTwo;

    beforeEach(async () => {
      [eventOne, eventTwo] = await Event.create([
        {
          tenantId,
          eventCode: 'EVT-1',
          name: 'Theatre Play',
          venue: 'Grand Stage',
          category: 'theatre',
          dateTime: futureDate(7),
          ticketPrice: 75,
          seatsAvailable: 30,
        },
        {
          tenantId,
          eventCode: 'EVT-2',
          name: 'Sports Derby',
          venue: 'National Stadium',
          category: 'sports',
          dateTime: futureDate(12),
          ticketPrice: 120,
          seatsAvailable: 500,
        },
      ]);
    });

    it('updates event details and rejects duplicate eventCode with 409', async () => {
      const conflictRes = await request(app)
        .put(`/api/events/${eventOne._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'EVT-2' });

      expect(conflictRes.status).toBe(409);

      const updateRes = await request(app)
        .put(`/api/events/${eventOne._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Theatre Play Revised', ticketPrice: 85 });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.event.name).toBe('Theatre Play Revised');
      expect(updateRes.body.data.event.ticketPrice).toBe(85);
    });

    it('adds seats atomically for ADMIN and rejects USER', async () => {
      const forbiddenRes = await request(app)
        .post(`/api/events/${eventOne._id}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 20 });

      expect(forbiddenRes.status).toBe(403);

      const okRes = await request(app)
        .post(`/api/events/${eventOne._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(okRes.status).toBe(200);
      expect(okRes.body.data.event.seatsAvailable).toBe(80);
    });

    it('deletes event for ADMIN', async () => {
      const delRes = await request(app)
        .delete(`/api/events/${eventOne._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(delRes.status).toBe(200);
      const found = await Event.findById(eventOne._id);
      expect(found).toBeNull();
    });
  });
});
