const pool = require('../config/db');
const { logAudit } = require('../services/auditService');
const { sendClaimApprovalEmail } = require('../services/emailService');

/**
 * Submit a Privacy-Preserving Contact/Claim Request with Ownership Proof
 */
async function createContactRequest(req, res) {
  try {
    const { item_id, verification_message } = req.body;

    if (!item_id || isNaN(parseInt(item_id, 10))) {
      return res.status(400).json({ success: false, message: 'Valid item ID is required.' });
    }

    if (!verification_message || verification_message.trim().length < 15) {
      return res.status(400).json({
        success: false,
        message: 'Please provide detailed proof of ownership (at least 15 characters, e.g. serial numbers, specific stickers, wallpaper, contents).'
      });
    }

    const itemId = parseInt(item_id, 10);

    // Verify item exists
    const [itemRows] = await pool.query(
      'SELECT id, title, reporter_id, status FROM items WHERE id = ? LIMIT 1',
      [itemId]
    );

    if (itemRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const item = itemRows[0];

    // User cannot claim their own item
    if (item.reporter_id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot submit a contact claim on an item you reported.'
      });
    }

    // Check duplicate request
    const [existing] = await pool.query(
      'SELECT id, status FROM contact_requests WHERE item_id = ? AND requester_id = ? LIMIT 1',
      [itemId, req.user.id]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: `You have already submitted a claim for this item (Status: ${existing[0].status}).`
      });
    }

    // Insert claim record
    const [result] = await pool.query(
      `INSERT INTO contact_requests (item_id, requester_id, reporter_id, verification_message, status)
       VALUES (?, ?, ?, ?, 'PENDING')`,
      [itemId, req.user.id, item.reporter_id, verification_message.trim()]
    );

    const claimId = result.insertId;

    // Update item status to CLAIM_REQUESTED if active
    if (item.status === 'ACTIVE') {
      await pool.query("UPDATE items SET status = 'CLAIM_REQUESTED' WHERE id = ?", [itemId]);
    }

    // Notify item reporter
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, link_url)
       VALUES (?, 'CONTACT_REQUEST', 'New Ownership Claim Submitted', ?, ?)`,
      [
        item.reporter_id,
        `${req.user.full_name} (${req.user.role}) has submitted ownership verification proof for "${item.title}".`,
        '/activity?tab=claims'
      ]
    );

    // Audit log
    await logAudit({
      userId: req.user.id,
      action: 'CLAIM_SUBMIT',
      entityType: 'CONTACT_REQUEST',
      entityId: claimId,
      req,
      details: `Claim submitted for item #${itemId} (${item.title})`
    });

    return res.status(201).json({
      success: true,
      message: 'Your contact request has been submitted. The finder will review your ownership proof.',
      data: { claimId }
    });
  } catch (error) {
    console.error('[Create Claim Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to submit contact request.' });
  }
}

/**
 * Get claims submitted by the current user
 * Privacy Rule: Reveals verified reporter institutional email ONLY if status is APPROVED!
 */
async function getMySubmittedClaims(req, res) {
  try {
    const [claims] = await pool.query(
      `SELECT cr.id, cr.item_id, cr.verification_message, cr.status, 
              cr.response_notes, cr.created_at, cr.reviewed_at,
              i.title AS item_title, i.item_type, i.status AS item_status,
              c.name AS category_name, l.name AS location_name,
              img.image_url,
              u.full_name AS reporter_name, u.department AS reporter_dept, r.name AS reporter_role,
              CASE WHEN cr.status = 'APPROVED' THEN u.email ELSE NULL END AS verified_reporter_email
       FROM contact_requests cr
       JOIN items i ON cr.item_id = i.id
       JOIN categories c ON i.category_id = c.id
       JOIN locations l ON i.location_id = l.id
       JOIN users u ON cr.reporter_id = u.id
       JOIN roles r ON u.role_id = r.id
       LEFT JOIN item_images img ON i.id = img.item_id AND img.is_primary = 1
       WHERE cr.requester_id = ?
       ORDER BY cr.created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({ success: true, data: claims });
  } catch (error) {
    console.error('[Get My Claims Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve your claims' });
  }
}

/**
 * Get incoming claims for items reported by current user
 */
async function getReceivedClaims(req, res) {
  try {
    const [claims] = await pool.query(
      `SELECT cr.id, cr.item_id, cr.verification_message, cr.status, 
              cr.response_notes, cr.created_at, cr.reviewed_at,
              i.title AS item_title, i.item_type, i.status AS item_status,
              u.id AS requester_id, u.full_name AS requester_name, 
              u.email AS requester_email, u.vit_id AS requester_vit_id,
              u.department AS requester_dept, r.name AS requester_role
       FROM contact_requests cr
       JOIN items i ON cr.item_id = i.id
       JOIN users u ON cr.requester_id = u.id
       JOIN roles r ON u.role_id = r.id
       WHERE cr.reporter_id = ?
       ORDER BY cr.created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({ success: true, data: claims });
  } catch (error) {
    console.error('[Get Received Claims Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve claims' });
  }
}

/**
 * Respond to a claim (Approve or Reject proof of ownership)
 */
async function respondToClaim(req, res) {
  try {
    const claimId = parseInt(req.params.id, 10);
    const { action, response_notes } = req.body; // 'APPROVE' or 'REJECT'

    if (!['APPROVE', 'REJECT'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Action must be APPROVE or REJECT.' });
    }

    // Retrieve claim & item details
    const [rows] = await pool.query(
      `SELECT cr.id, cr.item_id, cr.reporter_id, cr.requester_id, cr.status,
              i.title AS item_title,
              u_rep.email AS reporter_email, u_rep.full_name AS reporter_name,
              u_req.email AS requester_email, u_req.full_name AS requester_name
       FROM contact_requests cr
       JOIN items i ON cr.item_id = i.id
       JOIN users u_rep ON cr.reporter_id = u_rep.id
       JOIN users u_req ON cr.requester_id = u_req.id
       WHERE cr.id = ? LIMIT 1`,
      [claimId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Claim request not found.' });
    }

    const claim = rows[0];

    // Authorization check
    const isOwner = req.user.id === claim.reporter_id;
    const isStaff = ['ADMIN', 'SECURITY_STAFF'].includes(req.user.role);

    if (!isOwner && !isStaff) {
      return res.status(403).json({ success: false, message: 'Unauthorized to review this claim.' });
    }

    if (claim.status !== 'PENDING') {
      return res.status(409).json({ success: false, message: `This claim has already been ${claim.status.toLowerCase()}.` });
    }

    const newStatus = action === 'APPROVE' ? 'APPROVED' : 'REJECTED';

    // Update claim status
    await pool.query(
      `UPDATE contact_requests 
       SET status = ?, response_notes = ?, reviewed_at = NOW() 
       WHERE id = ?`,
      [newStatus, response_notes ? response_notes.trim() : null, claimId]
    );

    if (action === 'APPROVE') {
      // Update item status
      await pool.query("UPDATE items SET status = 'CLAIM_APPROVED' WHERE id = ?", [claim.item_id]);

      // Notify requester with confirmation
      await pool.query(
        `INSERT INTO notifications (user_id, type, title, message, link_url)
         VALUES (?, 'CLAIM_APPROVED', 'Claim Approved: Verified Contact Unlocked', ?, ?)`,
        [
          claim.requester_id,
          `Your claim for "${claim.item_title}" was approved by ${claim.reporter_name}. You can now view their institutional email.`,
          '/activity?tab=claims'
        ]
      );

      // Send institutional email with contact details
      sendClaimApprovalEmail(
        claim.requester_email,
        claim.item_title,
        claim.reporter_email,
        response_notes
      ).catch(err => console.error('[Email Notification Error]:', err.message));

      await logAudit({
        userId: req.user.id,
        action: 'CLAIM_APPROVE',
        entityType: 'CONTACT_REQUEST',
        entityId: claimId,
        req,
        details: `Approved claim for item #${claim.item_id}`
      });

      return res.status(200).json({
        success: true,
        message: 'Claim approved. The requester has been granted access to your institutional email.'
      });
    } else {
      // Notify requester of rejection
      await pool.query(
        `INSERT INTO notifications (user_id, type, title, message, link_url)
         VALUES (?, 'CLAIM_REJECTED', 'Claim Verification Not Accepted', ?, ?)`,
        [
          claim.requester_id,
          `Your claim for "${claim.item_title}" was declined by the reporter.`,
          '/activity?tab=claims'
        ]
      );

      await logAudit({
        userId: req.user.id,
        action: 'CLAIM_REJECT',
        entityType: 'CONTACT_REQUEST',
        entityId: claimId,
        req,
        details: `Rejected claim for item #${claim.item_id}`
      });

      return res.status(200).json({
        success: true,
        message: 'Claim request has been declined.'
      });
    }
  } catch (error) {
    console.error('[Respond Claim Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to process claim response' });
  }
}

/**
 * Mark Item as Recovered (Close recovery cycle)
 */
async function markItemRecovered(req, res) {
  try {
    const itemId = parseInt(req.params.id, 10);
    const { handover_notes } = req.body;

    const [rows] = await pool.query(
      'SELECT id, title, reporter_id, status FROM items WHERE id = ? LIMIT 1',
      [itemId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    const item = rows[0];
    const isOwner = req.user.id === item.reporter_id;
    const isStaff = ['ADMIN', 'SECURITY_STAFF'].includes(req.user.role);

    if (!isOwner && !isStaff) {
      return res.status(403).json({ success: false, message: 'Unauthorized to mark this item as recovered.' });
    }

    await pool.query(
      "UPDATE items SET status = 'RECOVERED' WHERE id = ?",
      [itemId]
    );

    // Notify reporter if done by staff, or notify approved claimant
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, link_url)
       VALUES (?, 'RECOVERED', 'Item Successfully Recovered!', ?, ?)`,
      [
        item.reporter_id,
        `Your item "${item.title}" has been marked as recovered.`,
        '/activity'
      ]
    );

    await logAudit({
      userId: req.user.id,
      action: 'RECOVERY_COMPLETE',
      entityType: 'ITEM',
      entityId: itemId,
      req,
      details: `Item marked as recovered. Notes: ${handover_notes || 'Handover completed'}`
    });

    return res.status(200).json({
      success: true,
      message: 'Item has been successfully marked as recovered!'
    });
  } catch (error) {
    console.error('[Mark Recovered Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to mark item recovered' });
  }
}

module.exports = {
  createContactRequest,
  getMySubmittedClaims,
  getReceivedClaims,
  respondToClaim,
  markItemRecovered
};
