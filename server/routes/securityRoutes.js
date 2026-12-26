const express = require('express');
const router = express.Router();
const securityController = require('../controllers/securityController');
const { verifyToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

// Security staff & admin access only
router.use(verifyToken, requireRole('SECURITY_STAFF', 'ADMIN'));

router.get('/dashboard', securityController.getSecurityDashboardData);
router.patch('/items/:id/custody', securityController.updateItemCustody);
router.post('/items/:id/handover', securityController.verifyHandoverAndRelease);

module.exports = router;
