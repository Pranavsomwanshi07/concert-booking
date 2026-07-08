const express = require('express');
const router = express.Router();
const Concert = require('../models/Concert');
const { protect, adminOnly } = require('../middleware/auth');

// @route GET /api/concerts
router.get('/', async (req, res) => {
  try {
    const { genre, city, search, status, page = 1, limit = 9 } = req.query;
    const filter = {};

    if (genre) filter.genre = genre;
    if (city) filter['venue.city'] = { $regex: city, $options: 'i' };
    if (status) filter.status = status;
    else filter.status = { $ne: 'cancelled' };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { artist: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Concert.countDocuments(filter);
    const concerts = await Concert.find(filter)
      .sort({ date: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: concerts.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: Number(page),
      concerts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/concerts/featured
router.get('/featured', async (req, res) => {
  try {
    const concerts = await Concert.find({ featured: true, status: 'upcoming' }).limit(4);
    res.json({ success: true, concerts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/concerts/:id
router.get('/:id', async (req, res) => {
  try {
    const concert = await Concert.findById(req.params.id);
    if (!concert) return res.status(404).json({ success: false, message: 'Concert not found' });
    res.json({ success: true, concert });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route POST /api/concerts (Admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const concert = await Concert.create(req.body);
    res.status(201).json({ success: true, concert });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route PUT /api/concerts/:id (Admin)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const concert = await Concert.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!concert) return res.status(404).json({ success: false, message: 'Concert not found' });
    res.json({ success: true, concert });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route DELETE /api/concerts/:id (Admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const concert = await Concert.findByIdAndDelete(req.params.id);
    if (!concert) return res.status(404).json({ success: false, message: 'Concert not found' });
    res.json({ success: true, message: 'Concert deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
