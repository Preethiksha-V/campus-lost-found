const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

// Admin only routes
router.use(verifyToken, requireRole('ADMIN'));

router.get('/metrics', adminController.getAdminMetrics);
router.get('/users', adminController.getUsers);
router.patch('/users/:id/status', adminController.toggleUserStatus);
router.get('/audit-logs', adminController.getAuditLogs);
router.post('/items/:id/moderate', adminController.moderateItem);

module.exports = router;
