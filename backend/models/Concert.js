const mongoose = require('mongoose');

const concertSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Concert title is required'],
    trim: true
  },
  artist: {
    type: String,
    required: [true, 'Artist name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  genre: {
    type: String,
    required: true,
    enum: ['Rock', 'Pop', 'Jazz', 'Classical', 'Electronic', 'Hip-Hop', 'R&B', 'Country', 'Metal', 'Folk', 'Other']
  },
  venue: {
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    capacity: { type: Number, required: true }
  },
  date: {
    type: Date,
    required: [true, 'Concert date is required']
  },
  time: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800'
  },
  tickets: {
    vip: {
      price: { type: Number, required: true },
      total: { type: Number, required: true },
      available: { type: Number, required: true }
    },
    premium: {
      price: { type: Number, required: true },
      total: { type: Number, required: true },
      available: { type: Number, required: true }
    },
    general: {
      price: { type: Number, required: true },
      total: { type: Number, required: true },
      available: { type: Number, required: true }
    }
  },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming'
  },
  featured: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Concert', concertSchema);
