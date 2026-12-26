const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claimController');
const { verifyToken } = require('../middleware/auth');

// All claim routes require authentication
router.use(verifyToken);

// Submit new contact claim with ownership proof
router.post('/', claimController.createContactRequest);

// Claims submitted by the logged-in user
router.get('/my-claims', claimController.getMySubmittedClaims);

// Claims received on items reported by the logged-in user
router.get('/received', claimController.getReceivedClaims);

// Respond to claim (Approve/Reject)
router.patch('/:id/respond', claimController.respondToClaim);

// Mark item recovered
router.post('/:id/recover', claimController.markItemRecovered);

module.exports = router;
