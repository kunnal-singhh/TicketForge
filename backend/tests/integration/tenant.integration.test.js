const request = require('supertest');
const createApp = require('../../src/app');
const env = require('../../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../../src/config/database');
const { Tenant } = require('../../src/models/Tenant');
const { User } = require('../../src/models/User');
const { Event } = require('../../src/models/Event');
const { Booking } = require('../../src/models/Booking');

describe('Multi-Tenant Isolation (Integration)', () => {
  let app;
  let acmeAdminToken;
  let acmeUserToken;
  let novaAdminToken;
  let novaUserToken;

  async function registerAndLogin({ name, email, password, tenantSlug, tenantName, role = 'USER' }) {
    const reg = await request(app).post('/api/auth/register').send({
      name,
      email,
      password,
      ...(tenantSlug ? { tenantSlug } : {}),
      ...(tenantName ? { tenantName } : {}),
    });
    if (role === 'ADMIN') {
      await User.updateOne({ email: email.toLowerCase() }, { $set: { role: 'ADMIN' } });
    }
    const loginRes = await request(app).post('/api/auth/login').send({ email, password });
    return {
      token: loginRes.body.data.token,
      user: loginRes.body.data.user,
      regStatus: reg.status,
    };
  }

  const futureDate = (daysAhead) =>
    new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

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

    acmeAdminToken = (
      await registerAndLogin({
        name: 'Acme Admin',
        email: 'admin@acme.dev',
        password: 'Password123!',
        tenantSlug: 'acme',
        tenantName: 'Acme Live',
        role: 'ADMIN',
      })
    ).token;

    acmeUserToken = (
      await registerAndLogin({
        name: 'Acme User',
        email: 'user@acme.dev',
        password: 'Password123!',
        tenantSlug: 'acme',
      })
    ).token;

    novaAdminToken = (
      await registerAndLogin({
        name: 'Nova Admin',
        email: 'admin@nova.dev',
        password: 'Password123!',
        tenantSlug: 'nova',
        tenantName: 'Nova Events',
        role: 'ADMIN',
      })
    ).token;

    novaUserToken = (
      await registerAndLogin({
        name: 'Nova User',
        email: 'user@nova.dev',
        password: 'Password123!',
        tenantSlug: 'nova',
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

  it('allows identical eventCode across different tenants while scoping event listings & search per tenant', async () => {
    const acmeCreate = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${acmeAdminToken}`)
      .send({
        eventCode: 'CONF-26',
        name: 'Acme Dev Summit',
        venue: 'Acme Hall',
        category: 'conference',
        dateTime: futureDate(7),
        ticketPrice: 99,
        seatsAvailable: 50,
      });
    expect(acmeCreate.status).toBe(201);

    const novaCreate = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${novaAdminToken}`)
      .send({
        eventCode: 'CONF-26',
        name: 'Nova Music Fest',
        venue: 'Nova Arena',
        category: 'concert',
        dateTime: futureDate(8),
        ticketPrice: 79,
        seatsAvailable: 100,
      });
    expect(novaCreate.status).toBe(201);

    const acmeList = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${acmeUserToken}`);
    expect(acmeList.status).toBe(200);
    expect(acmeList.body.data.events).toHaveLength(1);
    expect(acmeList.body.data.events[0].name).toBe('Acme Dev Summit');

    const novaSearch = await request(app)
      .get('/api/events/search?name=Acme')
      .set('Authorization', `Bearer ${novaUserToken}`);
    expect(novaSearch.status).toBe(200);
    expect(novaSearch.body.data.events).toHaveLength(0);
  });

  it('blocks cross-tenant reads, updates, deletes, bookings, cancellations, and header spoofing', async () => {
    const acmeEventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${acmeAdminToken}`)
      .send({
        eventCode: 'ACME-ONLY',
        name: 'Acme Exclusive',
        venue: 'Hall A',
        category: 'concert',
        dateTime: futureDate(5),
        ticketPrice: 50,
        seatsAvailable: 20,
      });
    const acmeEventId = acmeEventRes.body.data.event.id;

    // Cross-tenant GET /book /PUT /add-seats /DELETE must return 404
    expect(
      (
        await request(app)
          .get(`/api/events/${acmeEventId}`)
          .set('Authorization', `Bearer ${novaUserToken}`)
      ).status
    ).toBe(404);

    expect(
      (
        await request(app)
          .post(`/api/events/${acmeEventId}/book`)
          .set('Authorization', `Bearer ${novaUserToken}`)
          .send({ tickets: 1 })
      ).status
    ).toBe(404);

    expect(
      (
        await request(app)
          .put(`/api/events/${acmeEventId}`)
          .set('Authorization', `Bearer ${novaAdminToken}`)
          .send({ name: 'Hijacked' })
      ).status
    ).toBe(404);

    expect(
      (
        await request(app)
          .post(`/api/events/${acmeEventId}/add-seats`)
          .set('Authorization', `Bearer ${novaAdminToken}`)
          .send({ seats: 10 })
      ).status
    ).toBe(404);

    expect(
      (
        await request(app)
          .delete(`/api/events/${acmeEventId}`)
          .set('Authorization', `Bearer ${novaAdminToken}`)
      ).status
    ).toBe(404);

    // Cross-tenant booking cancellation returns 404
    const acmeBook = await request(app)
      .post(`/api/events/${acmeEventId}/book`)
      .set('Authorization', `Bearer ${acmeUserToken}`)
      .send({ tickets: 2 });
    expect(acmeBook.status).toBe(201);

    const novaCancel = await request(app)
      .post(`/api/bookings/${acmeBook.body.data.booking.id}/cancel`)
      .set('Authorization', `Bearer ${novaUserToken}`);
    expect(novaCancel.status).toBe(404);

    // Cross-tenant header spoofing fails with 403
    const spoofRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${acmeUserToken}`)
      .set('x-tenant-slug', 'nova');
    expect(spoofRes.status).toBe(403);
  });
});
