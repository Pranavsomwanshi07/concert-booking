const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Concert = require('../models/Concert');
const { protect } = require('../middleware/auth');

// @route POST /api/bookings
router.post('/', protect, async (req, res) => {
  try {
    const { concertId, ticketType, quantity, attendeeDetails } = req.body;

    const concert = await Concert.findById(concertId);
    if (!concert) return res.status(404).json({ success: false, message: 'Concert not found' });

    if (concert.status !== 'upcoming') {
      return res.status(400).json({ success: false, message: 'Bookings not available for this concert' });
    }

    const ticketInfo = concert.tickets[ticketType];
    if (!ticketInfo) return res.status(400).json({ success: false, message: 'Invalid ticket type' });

    if (ticketInfo.available < quantity) {
      return res.status(400).json({ success: false, message: `Only ${ticketInfo.available} tickets available` });
    }

    const totalPrice = ticketInfo.price * quantity;

    // Reduce available tickets
    concert.tickets[ticketType].available -= quantity;
    await concert.save();

    const booking = await Booking.create({
      user: req.user._id,
      concert: concertId,
      ticketType,
      quantity,
      totalPrice,
      attendeeDetails: attendeeDetails || { name: req.user.name, email: req.user.email }
    });

    await booking.populate('concert', 'title artist date venue image');

    res.status(201).json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/bookings/my
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('concert', 'title artist date venue image genre')
      .sort({ bookedAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/bookings/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('concert', 'title artist date venue image')
      .populate('user', 'name email');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route PUT /api/bookings/:id/cancel
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking already cancelled' });
    }

    // Restore available tickets
    const concert = await Concert.findById(booking.concert);
    if (concert) {
      concert.tickets[booking.ticketType].available += booking.quantity;
      await concert.save();
    }

    booking.status = 'cancelled';
    booking.paymentStatus = 'refunded';
    await booking.save();

    res.json({ success: true, message: 'Booking cancelled successfully', booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
