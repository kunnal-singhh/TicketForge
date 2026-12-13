const request = require('supertest');
const createApp = require('../../src/app');
const env = require('../../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../../src/config/database');
const { Tenant } = require('../../src/models/Tenant');
const { User } = require('../../src/models/User');
const { Event } = require('../../src/models/Event');
const { Booking } = require('../../src/models/Booking');

describe('Bookings API & Concurrency (Integration)', () => {
  let app;
  let adminToken;
  let userOneToken;
  let userTwoToken;
  let tenantId;

  async function registerAndLogin({ name, email, password, role = 'USER' }) {
    await request(app).post('/api/auth/register').send({ name, email, password });
    if (role === 'ADMIN') {
      await User.updateOne({ email: email.toLowerCase() }, { $set: { role: 'ADMIN' } });
    }
    const loginRes = await request(app).post('/api/auth/login').send({ email, password });
    return loginRes.body.data;
  }

  const futureDate = (daysAhead) =>
    new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

  const pastDate = (daysAgo) =>
    new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

  beforeAll(async () => {
    await connectDatabase(env.mongodbTestUri);
    await Event.syncIndexes();
    await Booking.syncIndexes();
    app = createApp();
  });

  beforeEach(async () => {
    await Booking.deleteMany({});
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

    userOneToken = (
      await registerAndLogin({
        name: 'Alice',
        email: 'alice@ticketforge.dev',
        password: 'Password123!',
      })
    ).token;
    userTwoToken = (
      await registerAndLogin({
        name: 'Bob',
        email: 'bob@ticketforge.dev',
        password: 'Password123!',
      })
    ).token;
  });

  afterAll(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});
    await Tenant.deleteMany({});
    await disconnectDatabase();
  });

  it('books tickets, snapshots price against later admin updates, and deducts seats', async () => {
    const event = await Event.create({
      tenantId,
      eventCode: 'SNAP-01',
      name: 'Synthwave Live',
      venue: 'Neon Hall',
      category: 'concert',
      dateTime: futureDate(10),
      ticketPrice: 40,
      seatsAvailable: 10,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ tickets: 3 });

    expect(bookRes.status).toBe(201);
    expect(bookRes.body.data.booking.tickets).toBe(3);
    expect(bookRes.body.data.booking.unitPriceSnapshot).toBe(40);
    expect(bookRes.body.data.booking.totalPrice).toBe(120);
    expect(bookRes.body.data.booking.status).toBe('confirmed');

    // Admin raises ticket price later; existing booking receipt must stay $120
    await request(app)
      .put(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketPrice: 100 });

    const myBookingsRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userOneToken}`);

    expect(myBookingsRes.status).toBe(200);
    expect(myBookingsRes.body.data.bookings).toHaveLength(1);
    expect(myBookingsRes.body.data.bookings[0].totalPrice).toBe(120);

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.seatsAvailable).toBe(7);
  });

  it('rejects invalid ticket counts, overbooking, and past-event bookings without changing seats', async () => {
    const upcoming = await Event.create({
      tenantId,
      eventCode: 'LIMIT-01',
      name: 'Small Room Show',
      venue: 'Studio',
      category: 'theatre',
      dateTime: futureDate(5),
      ticketPrice: 30,
      seatsAvailable: 2,
    });

    const past = await Event.create({
      tenantId,
      eventCode: 'OLD-01',
      name: 'Expired Show',
      venue: 'Old Venue',
      category: 'concert',
      dateTime: pastDate(1),
      ticketPrice: 30,
      seatsAvailable: 50,
    });

    const fractionalRes = await request(app)
      .post(`/api/events/${upcoming._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ tickets: 1.5 });
    expect(fractionalRes.status).toBe(400);

    const zeroRes = await request(app)
      .post(`/api/events/${upcoming._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ tickets: 0 });
    expect(zeroRes.status).toBe(400);

    const overbookRes = await request(app)
      .post(`/api/events/${upcoming._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ tickets: 5 });
    expect(overbookRes.status).toBe(409);

    const pastRes = await request(app)
      .post(`/api/events/${past._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ tickets: 1 });
    expect(pastRes.status).toBe(400);

    expect((await Event.findById(upcoming._id)).seatsAvailable).toBe(2);
    expect((await Event.findById(past._id)).seatsAvailable).toBe(50);
  });

  it('enforces ownership, double-cancellation guard, and atomic seat restoration on cancel', async () => {
    const event = await Event.create({
      tenantId,
      eventCode: 'CANC-01',
      name: 'Tech Conf',
      venue: 'Expo Center',
      category: 'conference',
      dateTime: futureDate(6),
      ticketPrice: 100,
      seatsAvailable: 10,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ tickets: 4 });

    const bookingId = bookRes.body.data.booking.id;

    // Another user cannot cancel Alice's booking
    const forbiddenRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userTwoToken}`);
    expect(forbiddenRes.status).toBe(403);

    // Alice cancels validly -> seats restored from 6 back to 10
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userOneToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.booking.status).toBe('cancelled');
    expect((await Event.findById(event._id)).seatsAvailable).toBe(10);

    // Second cancel must fail with 409 and NOT restore seats twice
    const doubleCancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userOneToken}`);
    expect(doubleCancelRes.status).toBe(409);
    expect((await Event.findById(event._id)).seatsAvailable).toBe(10);
  });

  it('prevents overselling under concurrent Promise.all last-ticket contention', async () => {
    const event = await Event.create({
      tenantId,
      eventCode: 'RACE-01',
      name: 'Sold Out Finale',
      venue: 'Main Stadium',
      category: 'sports',
      dateTime: futureDate(8),
      ticketPrice: 75,
      seatsAvailable: 2,
    });

    // 8 concurrent users each trying to book 1 ticket when only 2 seats remain
    const tokens = [
      userOneToken,
      userTwoToken,
      userOneToken,
      userTwoToken,
      userOneToken,
      userTwoToken,
      userOneToken,
      userTwoToken,
    ];

    const responses = await Promise.all(
      tokens.map((token) =>
        request(app)
          .post(`/api/events/${event._id}/book`)
          .set('Authorization', `Bearer ${token}`)
          .send({ tickets: 1 })
      )
    );

    const successes = responses.filter((r) => r.status === 201);
    const conflicts = responses.filter((r) => r.status === 409);

    expect(successes).toHaveLength(2);
    expect(conflicts).toHaveLength(6);

    const finalEvent = await Event.findById(event._id);
    expect(finalEvent.seatsAvailable).toBe(0);

    const confirmedBookings = await Booking.find({
      eventId: event._id,
      status: 'confirmed',
    });
    expect(confirmedBookings).toHaveLength(2);
  });

  it('deduplicates repeated POST /book requests sharing an Idempotency-Key and blocks deleting events with active bookings', async () => {
    const event = await Event.create({
      tenantId,
      eventCode: 'IDEMP-01',
      name: 'Idempotent Gala',
      venue: 'Symphony Hall',
      category: 'concert',
      dateTime: futureDate(9),
      ticketPrice: 60,
      seatsAvailable: 10,
    });

    const first = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .set('Idempotency-Key', 'checkout-key-001')
      .send({ tickets: 2 });

    expect(first.status).toBe(201);
    expect(first.body.data.seatsRemaining).toBe(8);

    const replay = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .set('Idempotency-Key', 'checkout-key-001')
      .send({ tickets: 2 });

    expect(replay.status).toBe(200);
    expect(replay.body.data.booking.id).toBe(first.body.data.booking.id);
    expect(replay.body.data.seatsRemaining).toBe(8);
    expect((await Event.findById(event._id)).seatsAvailable).toBe(8);

    // Admin cannot delete an event that has confirmed bookings
    const deleteBlocked = await request(app)
      .delete(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteBlocked.status).toBe(409);
  });

  it('returns 200 cleanly from GET /api/bookings/me when a cancelled booking event was deleted and returns 400 on malformed JSON', async () => {
    const malformedRes = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(malformedRes.status).toBe(400);

    const event = await Event.create({
      tenantId,
      eventCode: 'DEL-SAFE',
      name: 'Temporary Event',
      venue: 'Hall',
      category: 'concert',
      dateTime: futureDate(4),
      ticketPrice: 25,
      seatsAvailable: 10,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ tickets: 1 });
    await request(app)
      .post(`/api/bookings/${bookRes.body.data.booking.id}/cancel`)
      .set('Authorization', `Bearer ${userOneToken}`);

    const delRes = await request(app)
      .delete(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);

    const myBookingsRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userOneToken}`);
    expect(myBookingsRes.status).toBe(200);
    expect(myBookingsRes.body.data.bookings).toHaveLength(1);
    expect(myBookingsRes.body.data.bookings[0].event).toBeNull();
  });
});
