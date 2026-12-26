const express = require('express');
const router = express.Router();
const metaController = require('../controllers/metaController');

router.get('/categories', metaController.getCategories);
router.get('/locations', metaController.getLocations);
router.get('/stats', metaController.getPublicStats);

module.exports = router;
