const pool = require('../config/db');
const { logAudit } = require('../services/auditService');

/**
 * Get items relevant to Security Staff
 * (All FOUND items, custody logs, items in SECURITY_OFFICE, pending handovers)
 */
async function getSecurityDashboardData(req, res) {
  try {
    // Custody items
    const [custodyItems] = await pool.query(
      `SELECT i.id, i.title, i.item_type, i.storage_custody, i.custody_details,
              i.status, i.event_date, i.created_at,
              c.name AS category_name, l.name AS location_name,
              u.full_name AS reporter_name, u.vit_id AS reporter_vit_id,
              img.image_url,
              (SELECT COUNT(*) FROM contact_requests cr WHERE cr.item_id = i.id AND cr.status = 'PENDING') AS pending_claims_count
       FROM items i
       JOIN categories c ON i.category_id = c.id
       JOIN locations l ON i.location_id = l.id
       JOIN users u ON i.reporter_id = u.id
       LEFT JOIN item_images img ON i.id = img.item_id AND img.is_primary = 1
       WHERE i.item_type = 'FOUND' OR i.storage_custody = 'SECURITY_OFFICE'
       ORDER BY i.created_at DESC`
    );

    // Approved claims awaiting handover
    const [pendingHandovers] = await pool.query(
      `SELECT cr.id AS claim_id, cr.verification_message, cr.created_at AS claim_date,
              i.id AS item_id, i.title AS item_title, i.storage_custody, i.custody_details,
              u_req.id AS claimant_id, u_req.full_name AS claimant_name, 
              u_req.email AS claimant_email, u_req.vit_id AS claimant_vit_id,
              u_req.department AS claimant_dept,
              u_rep.full_name AS finder_name, u_rep.vit_id AS finder_vit_id
       FROM contact_requests cr
       JOIN items i ON cr.item_id = i.id
       JOIN users u_req ON cr.requester_id = u_req.id
       JOIN users u_rep ON cr.reporter_id = u_rep.id
       WHERE cr.status = 'APPROVED' AND i.status != 'RECOVERED'`
    );

    // Recent custody audit actions
    const [recentCustodyLogs] = await pool.query(
      `SELECT cl.id, cl.item_id, cl.previous_custody, cl.new_custody, cl.remarks, cl.created_at,
              i.title AS item_title, u.full_name AS handled_by_name
       FROM custody_logs cl
       JOIN items i ON cl.item_id = i.id
       JOIN users u ON cl.handled_by = u.id
       ORDER BY cl.created_at DESC LIMIT 10`
    );

    return res.status(200).json({
      success: true,
      data: {
        custodyItems,
        pendingHandovers,
        recentCustodyLogs,
        stats: {
          totalInCustody: custodyItems.filter(i => i.storage_custody === 'SECURITY_OFFICE').length,
          pendingHandoversCount: pendingHandovers.length,
          totalFoundHandled: custodyItems.length
        }
      }
    });
  } catch (error) {
    console.error('[Security Dashboard Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve security data' });
  }
}

/**
 * Update custody status and locker reference for an item
 */
async function updateItemCustody(req, res) {
  try {
    const itemId = parseInt(req.params.id, 10);
    const { storage_custody, custody_details, remarks } = req.body;

    const [itemRows] = await pool.query(
      'SELECT id, title, storage_custody FROM items WHERE id = ? LIMIT 1',
      [itemId]
    );

    if (itemRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    const item = itemRows[0];
    const previousCustody = item.storage_custody;

    // Update item
    await pool.query(
      'UPDATE items SET storage_custody = ?, custody_details = ? WHERE id = ?',
      [storage_custody, custody_details ? custody_details.trim() : null, itemId]
    );

    // Record in custody_logs
    await pool.query(
      `INSERT INTO custody_logs (item_id, handled_by, previous_custody, new_custody, remarks)
       VALUES (?, ?, ?, ?, ?)`,
      [itemId, req.user.id, previousCustody, storage_custody, remarks || `Custody relocated by ${req.user.full_name}`]
    );

    // Audit log
    await logAudit({
      userId: req.user.id,
      action: 'CUSTODY_RELOCATE',
      entityType: 'ITEM',
      entityId: itemId,
      req,
      details: `Custody updated to ${storage_custody} (${custody_details || 'N/A'})`
    });

    return res.status(200).json({
      success: true,
      message: 'Custody location updated and audit trail recorded.'
    });
  } catch (error) {
    console.error('[Update Custody Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to update custody' });
  }
}

/**
 * Complete verified handover release to approved claimant
 */
async function verifyHandoverAndRelease(req, res) {
  try {
    const itemId = parseInt(req.params.id, 10);
    const { claimant_vit_id, remarks } = req.body;

    const [itemRows] = await pool.query(
      'SELECT id, title, reporter_id FROM items WHERE id = ? LIMIT 1',
      [itemId]
    );

    if (itemRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    const item = itemRows[0];

    // Release only to someone whose claim on this item was approved
    const [claimRows] = await pool.query(
      `SELECT cr.id FROM contact_requests cr
       JOIN users u ON cr.requester_id = u.id
       WHERE cr.item_id = ? AND cr.status = 'APPROVED' AND u.vit_id = ? LIMIT 1`,
      [itemId, String(claimant_vit_id || '').trim().toUpperCase()]
    );

    if (claimRows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'This ID does not match an approved claim for the item.'
      });
    }

    // Mark item recovered
    await pool.query("UPDATE items SET status = 'RECOVERED' WHERE id = ?", [itemId]);

    // Record custody release
    await pool.query(
      `INSERT INTO custody_logs (item_id, handled_by, previous_custody, new_custody, remarks)
       VALUES (?, ?, 'SECURITY_OFFICE', 'RELEASED_TO_OWNER', ?)`,
      [itemId, req.user.id, `Released to verified claimant (ID: ${claimant_vit_id}). ${remarks || ''}`]
    );

    // Notify reporter
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, link_url)
       VALUES (?, 'RECOVERED', 'Item Handover Completed by Campus Security', ?, ?)`,
      [
        item.reporter_id,
        `Item "${item.title}" was verified and physically released to the rightful claimant by Security Officer ${req.user.full_name}.`,
        '/activity'
      ]
    );

    // Audit log
    await logAudit({
      userId: req.user.id,
      action: 'SECURITY_HANDOVER_COMPLETE',
      entityType: 'ITEM',
      entityId: itemId,
      req,
      details: `Item handed over to claimant ${claimant_vit_id}. Handled by security officer ${req.user.vit_id}`
    });

    return res.status(200).json({
      success: true,
      message: 'Item verified and successfully released to claimant. Handover finalized.'
    });
  } catch (error) {
    console.error('[Handover Verify Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to finalize handover' });
  }
}

module.exports = {
  getSecurityDashboardData,
  updateItemCustody,
  verifyHandoverAndRelease
};
