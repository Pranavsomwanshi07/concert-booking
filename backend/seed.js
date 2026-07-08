const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Concert = require('./models/Concert');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/concert_booking';

const concerts = [
  {
    title: 'Neon Nights World Tour',
    artist: 'The Electric Waves',
    description: 'Experience the ultimate electronic music spectacular with dazzling light shows, immersive visuals, and non-stop dancing. The Electric Waves bring their world-famous Neon Nights show to your city for one unforgettable night.',
    genre: 'Electronic',
    venue: { name: 'Madison Square Garden', address: '4 Pennsylvania Plaza', city: 'New York', capacity: 20000 },
    date: new Date('2025-03-15'),
    time: '8:00 PM',
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
    tickets: {
      vip: { price: 5000, total: 500, available: 320 },
      premium: { price: 2500, total: 2000, available: 1500 },
      general: { price: 999, total: 10000, available: 8000 }
    },
    featured: true,
    status: 'upcoming'
  },
  {
    title: 'Jazz Under the Stars',
    artist: 'Miles & The Quartet',
    description: 'An intimate evening of world-class jazz music performed under the open sky. Miles & The Quartet bring their soulful sound and improvisational genius to a magical outdoor setting.',
    genre: 'Jazz',
    venue: { name: 'Millennium Park', address: '201 E Randolph St', city: 'Chicago', capacity: 5000 },
    date: new Date('2025-04-20'),
    time: '7:30 PM',
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800',
    tickets: {
      vip: { price: 4000, total: 200, available: 150 },
      premium: { price: 2000, total: 1000, available: 700 },
      general: { price: 799, total: 3000, available: 2500 }
    },
    featured: true,
    status: 'upcoming'
  },
  {
    title: 'Rock Inferno 2025',
    artist: 'Shattered Glass',
    description: 'The most explosive rock concert of the decade. Shattered Glass delivers skull-crushing riffs, pyrotechnics, and a raw energy that will leave you breathless. This is rock and roll at its finest.',
    genre: 'Rock',
    venue: { name: 'Staples Center', address: '1111 S Figueroa St', city: 'Los Angeles', capacity: 18000 },
    date: new Date('2025-05-10'),
    time: '9:00 PM',
    image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800',
    tickets: {
      vip: { price: 6000, total: 600, available: 400 },
      premium: { price: 3000, total: 3000, available: 2100 },
      general: { price: 1299, total: 12000, available: 9500 }
    },
    featured: true,
    status: 'upcoming'
  },
  {
    title: 'Symphony of Dreams',
    artist: 'Royal Philharmonic Orchestra',
    description: 'An evening of breathtaking classical masterpieces performed by the world-renowned Royal Philharmonic Orchestra. Experience Beethoven, Mozart, and Tchaikovsky like never before.',
    genre: 'Classical',
    venue: { name: 'Carnegie Hall', address: '881 7th Ave', city: 'New York', capacity: 2804 },
    date: new Date('2025-06-05'),
    time: '7:00 PM',
    image: 'https://images.unsplash.com/photo-1501612780327-45045538702b?w=800',
    tickets: {
      vip: { price: 7000, total: 300, available: 200 },
      premium: { price: 4000, total: 800, available: 600 },
      general: { price: 1999, total: 1500, available: 1200 }
    },
    featured: false,
    status: 'upcoming'
  },
  {
    title: 'Hip Hop Legends Live',
    artist: 'Various Artists',
    description: 'The biggest names in hip hop gather for one legendary night. Featuring surprise guests, freestyle battles, and a celebration of the culture that changed the world.',
    genre: 'Hip-Hop',
    venue: { name: 'Barclays Center', address: '620 Atlantic Ave', city: 'Brooklyn', capacity: 17000 },
    date: new Date('2025-07-18'),
    time: '8:30 PM',
    image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=800',
    tickets: {
      vip: { price: 5500, total: 700, available: 500 },
      premium: { price: 2500, total: 4000, available: 3000 },
      general: { price: 1099, total: 10000, available: 8500 }
    },
    featured: true,
    status: 'upcoming'
  },
  {
    title: 'Pop Sensation Tour',
    artist: 'Luna Sky',
    description: 'Luna Sky brings her award-winning Pop Sensation Tour to you. Spectacular stage production, chart-topping hits, and a show that redefines pop music entertainment.',
    genre: 'Pop',
    venue: { name: 'United Center', address: '1901 W Madison St', city: 'Chicago', capacity: 20000 },
    date: new Date('2025-08-22'),
    time: '7:00 PM',
    image: 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800',
    tickets: {
      vip: { price: 4500, total: 800, available: 600 },
      premium: { price: 2200, total: 5000, available: 4000 },
      general: { price: 899, total: 12000, available: 10000 }
    },
    featured: false,
    status: 'upcoming'
  }
];

async function seedDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    await User.deleteMany({});
    await Concert.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@concertbooking.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1234567890'
    });
    console.log('👤 Admin created:', admin.email);

    // Create demo user
    const user = await User.create({
      name: 'John Doe',
      email: 'user@example.com',
      password: 'user123',
      role: 'user',
      phone: '+0987654321'
    });
    console.log('👤 Demo user created:', user.email);

    await Concert.insertMany(concerts);
    console.log(`🎵 ${concerts.length} concerts seeded`);

    console.log('\n✅ Database seeded successfully!');
    console.log('Admin: admin@concertbooking.com / admin123');
    console.log('User:  user@example.com / user123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
}

seedDB();
