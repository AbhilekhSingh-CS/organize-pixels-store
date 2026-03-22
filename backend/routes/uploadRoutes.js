const express = require('express');
const router = express.Router();
const { cloudinary, upload } = require('../config/cloudinary');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', protect, adminOnly, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      console.error('Multer error:', err);
      return res.status(500).json({ message: 'Upload failed', error: err.message });
    }
    console.log('File received:', req.file);
    if (!req.file) {
      return res.status(400).json({ message: 'No file received' });
    }
    res.json({
      imageUrl: req.file.path,
      publicId: req.file.filename,
    });
  });
});

module.exports = router;