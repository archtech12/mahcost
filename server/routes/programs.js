const express = require('express');
const Program = require('../models/Program');
const { protect, restrictTo } = require('../middleware/auth');
const router = express.Router();

// Get all programs (public)
router.get('/', async (req, res) => {
  try {
    const programs = await Program.find({ isActive: true });
    res.json(programs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new program (admin only)
router.post('/', protect, restrictTo('admin'), async (req, res) => {
  try {
    const program = new Program(req.body);
    await program.save();
    res.status(201).json(program);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update program (admin only)
router.put('/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    const program = await Program.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(program);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete program (admin only)
router.delete('/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    await Program.findByIdAndDelete(req.params.id);
    res.json({ message: 'Program deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;