const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const { verifyToken, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public / Filtered Search
router.get('/', optionalAuth, itemController.searchItems);

// Authenticated user's own reports
router.get('/user/my-reports', verifyToken, itemController.getUserReports);

// Item Details
router.get('/:id', optionalAuth, itemController.getItemById);

// Algorithmic matches for an item
router.get('/:id/matches', verifyToken, itemController.getItemMatches);

// Report new Lost or Found item
router.post('/', verifyToken, upload.single('image'), itemController.createItem);

// Update status
router.patch('/:id/status', verifyToken, itemController.updateItemStatus);

module.exports = router;
