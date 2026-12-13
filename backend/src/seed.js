const bcrypt = require('bcryptjs');
const env = require('./config/env');
const { connectDatabase, disconnectDatabase } = require('./config/database');
const { Tenant } = require('./models/Tenant');
const { User } = require('./models/User');
const { Event } = require('./models/Event');
const { Booking } = require('./models/Booking');

const daysFromNow = (days, hour = 19) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

async function seed() {
  const shouldReset = process.argv.includes('--reset');

  await connectDatabase(env.mongodbUri);
  console.log('Connected to MongoDB for seeding...');

  await Event.syncIndexes();
  await Booking.syncIndexes();

  if (shouldReset) {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});
    await Tenant.deleteMany({});
    console.log('Cleared existing tenants, users, events, and bookings.');
  }

  const defaultTenant = await Tenant.findOneAndUpdate(
    { slug: 'default' },
    { $setOnInsert: { name: 'Ticket Forge Live', slug: 'default', isActive: true } },
    { upsert: true, new: true }
  );

  const novaTenant = await Tenant.findOneAndUpdate(
    { slug: 'nova-events' },
    { $setOnInsert: { name: 'Nova Events', slug: 'nova-events', isActive: true } },
    { upsert: true, new: true }
  );

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const userPasswordHash = await bcrypt.hash('User@123', 10);

  const admin = await User.findOneAndUpdate(
    { email: 'admin@ticketforge.dev' },
    {
      $setOnInsert: {
        name: 'Ticket Forge Admin',
        email: 'admin@ticketforge.dev',
        passwordHash: adminPasswordHash,
        role: 'ADMIN',
      },
      $set: { tenantId: defaultTenant._id },
    },
    { upsert: true, new: true }
  );

  const demoUser = await User.findOneAndUpdate(
    { email: 'user@ticketforge.dev' },
    {
      $setOnInsert: {
        name: 'Alex Rivera',
        email: 'user@ticketforge.dev',
        passwordHash: userPasswordHash,
        role: 'USER',
      },
      $set: { tenantId: defaultTenant._id },
    },
    { upsert: true, new: true }
  );

  const novaAdmin = await User.findOneAndUpdate(
    { email: 'admin@nova.dev' },
    {
      $setOnInsert: {
        name: 'Nova Admin',
        email: 'admin@nova.dev',
        passwordHash: adminPasswordHash,
        role: 'ADMIN',
        tenantId: novaTenant._id,
      },
    },
    { upsert: true, new: true }
  );

  const novaUser = await User.findOneAndUpdate(
    { email: 'user@nova.dev' },
    {
      $setOnInsert: {
        name: 'Nova Member',
        email: 'user@nova.dev',
        passwordHash: userPasswordHash,
        role: 'USER',
        tenantId: novaTenant._id,
      },
    },
    { upsert: true, new: true }
  );

  // Backfill any legacy pre-multi-tenant documents into defaultTenant
  await User.updateMany(
    { tenantId: { $exists: false } },
    { $set: { tenantId: defaultTenant._id } }
  );
  await Event.updateMany(
    { tenantId: { $exists: false } },
    { $set: { tenantId: defaultTenant._id } }
  );
  await Booking.updateMany(
    { tenantId: { $exists: false } },
    { $set: { tenantId: defaultTenant._id } }
  );

  const sampleEvents = [
    {
      tenantId: defaultTenant._id,
      eventCode: 'NEON-2026',
      name: 'Neon Horizon Electronic Live',
      venue: 'Indiranagar Dome, Bengaluru',
      category: 'concert',
      dateTime: daysFromNow(7, 20),
      ticketPrice: 49.99,
      seatsAvailable: 120,
      createdBy: admin._id,
    },
    {
      tenantId: defaultTenant._id,
      eventCode: 'JSCONF-26',
      name: 'Full-Stack Craftsmanship Summit',
      venue: 'KTPO Convention Center, Whitefield',
      category: 'conference',
      dateTime: daysFromNow(14, 9),
      ticketPrice: 149.0,
      seatsAvailable: 250,
      createdBy: admin._id,
    },
    {
      tenantId: defaultTenant._id,
      eventCode: 'DERBY-26',
      name: 'Champions League Semi-Final Watch & Fan Fest',
      venue: 'Chinnaswamy Fan Arena',
      category: 'sports',
      dateTime: daysFromNow(10, 18),
      ticketPrice: 35.0,
      seatsAvailable: 60,
      createdBy: admin._id,
    },
    {
      tenantId: defaultTenant._id,
      eventCode: 'HAMLET-26',
      name: 'Modern Hamlet — Stage Premiere',
      venue: 'Ranga Shankara Theatre',
      category: 'theatre',
      dateTime: daysFromNow(21, 19),
      ticketPrice: 65.0,
      seatsAvailable: 0,
      createdBy: admin._id,
    },
    {
      tenantId: defaultTenant._id,
      eventCode: 'RETRO-PAST',
      name: 'Acoustic Vinyl Night (Past Event)',
      venue: 'Koramangala Loft',
      category: 'concert',
      dateTime: daysFromNow(-3, 20),
      ticketPrice: 25.0,
      seatsAvailable: 15,
      createdBy: admin._id,
    },
    {
      tenantId: novaTenant._id,
      eventCode: 'NEON-2026',
      name: 'Nova Synth Orchestra',
      venue: 'Nova Skydeck, Mumbai',
      category: 'concert',
      dateTime: daysFromNow(9, 20),
      ticketPrice: 89.0,
      seatsAvailable: 80,
      createdBy: novaAdmin._id,
    },
  ];

  for (const evt of sampleEvents) {
    await Event.findOneAndUpdate(
      { tenantId: evt.tenantId, eventCode: evt.eventCode },
      { $setOnInsert: evt },
      { upsert: true, new: true }
    );
  }

  console.log('Seeded multi-tenant demo accounts and events:');
  console.log(`  Tenant [default]:     ${admin.email} / Admin@123 | ${demoUser.email} / User@123`);
  console.log(`  Tenant [nova-events]: ${novaAdmin.email} / Admin@123 | ${novaUser.email} / User@123`);

  await disconnectDatabase();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectDatabase();
  process.exit(1);
});
