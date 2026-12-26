const pool = require('../config/db');

/**
 * Record an audit log entry
 * @param {Object} params
 * @param {number|null} params.userId
 * @param {string} params.action - e.g. 'USER_LOGIN', 'ITEM_CREATE', 'CLAIM_APPROVE'
 * @param {string} params.entityType - e.g. 'USER', 'ITEM', 'CONTACT_REQUEST'
 * @param {number|null} params.entityId
 * @param {Object} [params.req] - Express request object for IP address extraction
 * @param {string} [params.details] - Additional contextual details
 */
async function logAudit({ userId = null, action, entityType = 'SYSTEM', entityId = null, req = null, details = null }) {
  try {
    let ipAddress = null;
    if (req) {
      // Not X-Forwarded-For directly: a client can put anything in that header.
      ipAddress = req.ip || null;
    }

    await pool.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, details)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, action, entityType, entityId, ipAddress, details]
    );
  } catch (err) {
    // Non-blocking: audit failure should not crash the main transaction
    console.error('[Audit Log Failure]:', err.message);
  }
}

module.exports = { logAudit };
