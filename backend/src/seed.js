const bcrypt = require('bcryptjs');
const env = require('./config/env');
const { connectDatabase, disconnectDatabase } = require('./config/database');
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

  if (shouldReset) {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing users, events, and bookings.');
  }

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
    },
    { upsert: true, new: true }
  );

  const sampleEvents = [
    {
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
      eventCode: 'HAMLET-26',
      name: 'Modern Hamlet — Stage Premiere',
      venue: 'Ranga Shankara Theatre',
      category: 'theatre',
      dateTime: daysFromNow(21, 19),
      ticketPrice: 65.0,
      seatsAvailable: 0, // Sold-out showcase for UI validation
      createdBy: admin._id,
    },
    {
      eventCode: 'RETRO-PAST',
      name: 'Acoustic Vinyl Night (Past Event)',
      venue: 'Koramangala Loft',
      category: 'concert',
      dateTime: daysFromNow(-3, 20),
      ticketPrice: 25.0,
      seatsAvailable: 15,
      createdBy: admin._id,
    },
  ];

  for (const evt of sampleEvents) {
    await Event.findOneAndUpdate(
      { eventCode: evt.eventCode },
      { $setOnInsert: evt },
      { upsert: true, new: true }
    );
  }

  console.log('Seeded demo accounts and events:');
  console.log(`  ADMIN: ${admin.email} / Admin@123`);
  console.log(`  USER:  ${demoUser.email} / User@123`);

  await disconnectDatabase();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectDatabase();
  process.exit(1);
});
