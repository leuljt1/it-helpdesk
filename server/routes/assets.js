const express = require('express');
const router = express.Router();
const Asset = require('../models/Asset');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);

// Any logged-in user: assets assigned to me
// (must stay above the '/:id' routes)
router.get('/mine', async (req, res) => {
  try {
    const assets = await Asset.find({ assignedTo: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(assets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: all assets
router.get('/', adminOnly, async (req, res) => {
  try {
    const assets = await Asset.find()
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    res.json(assets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: create
router.post('/', adminOnly, async (req, res) => {
  try {
    const asset = await Asset.create(req.body);
    res.status(201).json(asset);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin: update
router.put('/:id', adminOnly, async (req, res) => {
  try {
    const asset = await Asset.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    res.json(asset);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin: delete
router.delete('/:id', adminOnly, async (req, res) => {
  try {
    const asset = await Asset.findByIdAndDelete(req.params.id);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    res.json({ message: 'Asset deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;