const pool = require('../config/db');
const { logAudit } = require('../services/auditService');

/**
 * Get comprehensive Admin Dashboard statistics & chart analytics
 */
async function getAdminMetrics(req, res) {
  try {
    const [[{ total_users }]] = await pool.query('SELECT COUNT(*) AS total_users FROM users');
    const [[{ total_items }]] = await pool.query('SELECT COUNT(*) AS total_items FROM items');
    const [[{ lost_count }]] = await pool.query("SELECT COUNT(*) AS lost_count FROM items WHERE item_type = 'LOST'");
    const [[{ found_count }]] = await pool.query("SELECT COUNT(*) AS found_count FROM items WHERE item_type = 'FOUND'");
    const [[{ active_count }]] = await pool.query("SELECT COUNT(*) AS active_count FROM items WHERE status = 'ACTIVE'");
    const [[{ pending_claims }]] = await pool.query("SELECT COUNT(*) AS pending_claims FROM contact_requests WHERE status = 'PENDING'");
    const [[{ recovered_count }]] = await pool.query("SELECT COUNT(*) AS recovered_count FROM items WHERE status = 'RECOVERED'");
    const [[{ closed_count }]] = await pool.query("SELECT COUNT(*) AS closed_count FROM items WHERE status = 'CLOSED'");

    // Items by category
    const [itemsByCategory] = await pool.query(
      `SELECT c.name, COUNT(i.id) AS count
       FROM categories c
       LEFT JOIN items i ON c.id = i.category_id
       GROUP BY c.id, c.name
       ORDER BY count DESC`
    );

    // Items by location
    const [itemsByLocation] = await pool.query(
      `SELECT l.name, COUNT(i.id) AS count
       FROM locations l
       LEFT JOIN items i ON l.id = i.location_id
       GROUP BY l.id, l.name
       ORDER BY count DESC LIMIT 8`
    );

    // Recent items
    const [recentItems] = await pool.query(
      `SELECT i.id, i.title, i.item_type, i.status, i.created_at,
              c.name AS category_name, u.full_name AS reporter_name
       FROM items i
       JOIN categories c ON i.category_id = c.id
       JOIN users u ON i.reporter_id = u.id
       ORDER BY i.created_at DESC LIMIT 6`
    );

    const recoveryRate = total_items > 0 ? Math.round((recovered_count / total_items) * 100) : 0;

    return res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalUsers: total_users,
          totalItems: total_items,
          lostItems: lost_count,
          foundItems: found_count,
          activeItems: active_count,
          pendingClaims: pending_claims,
          recoveredItems: recovered_count,
          closedCases: closed_count,
          recoveryRate: `${recoveryRate}%`
        },
        charts: {
          byCategory: itemsByCategory,
          byLocation: itemsByLocation
        },
        recentItems
      }
    });
  } catch (error) {
    console.error('[Admin Metrics Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve admin metrics' });
  }
}

/**
 * Manage Users (List, Search, Role Filter, Pagination)
 */
async function getUsers(req, res) {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (role) {
      conditions.push('r.name = ?');
      params.push(role);
    }

    if (search && search.trim()) {
      const q = `%${search.trim()}%`;
      conditions.push('(u.full_name LIKE ? OR u.email LIKE ? OR u.vit_id LIKE ? OR u.department LIKE ?)');
      params.push(q, q, q, q);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM users u JOIN roles r ON u.role_id = r.id ${whereClause}`,
      params
    );

    const [users] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.vit_id, u.department, u.year_or_category, 
              u.is_active, u.is_verified, u.created_at, r.name AS role,
              (SELECT COUNT(*) FROM items WHERE reporter_id = u.id) AS reports_count
       FROM users u
       JOIN roles r ON u.role_id = r.id
       ${whereClause}
       ORDER BY u.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    return res.status(200).json({
      success: true,
      data: users,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('[Admin Get Users Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve users' });
  }
}

/**
 * Toggle User Active Status (Deactivate / Reactivate)
 */
async function toggleUserStatus(req, res) {
  try {
    const userId = parseInt(req.params.id, 10);
    const { is_active } = req.body;

    if (userId === req.user.id) {
      return res.status(400).json({ success: false, message: 'Administrators cannot deactivate their own account.' });
    }

    await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [is_active ? 1 : 0, userId]);

    await logAudit({
      userId: req.user.id,
      action: is_active ? 'USER_REACTIVATED' : 'USER_DEACTIVATED',
      entityType: 'USER',
      entityId: userId,
      req,
      details: `User #${userId} status set to ${is_active ? 'Active' : 'Deactivated'}`
    });

    return res.status(200).json({
      success: true,
      message: `User account has been ${is_active ? 'activated' : 'deactivated'}.`
    });
  } catch (error) {
    console.error('[Toggle User Status Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to update user status' });
  }
}

/**
 * Get Security Audit Trail Logs
 */
async function getAuditLogs(req, res) {
  try {
    const { action, entity_type, page = 1, limit = 25 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (action) {
      conditions.push('a.action = ?');
      params.push(action);
    }
    if (entity_type) {
      conditions.push('a.entity_type = ?');
      params.push(entity_type);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM audit_logs a ${whereClause}`,
      params
    );

    const [logs] = await pool.query(
      `SELECT a.id, a.user_id, a.action, a.entity_type, a.entity_id, 
              a.ip_address, a.details, a.created_at,
              u.full_name AS user_name, u.email AS user_email, u.vit_id AS user_vit_id
       FROM audit_logs a
       LEFT JOIN users u ON a.user_id = u.id
       ${whereClause}
       ORDER BY a.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    return res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('[Get Audit Logs Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve audit trail' });
  }
}

/**
 * Remove or Force Close an inappropriate item record
 */
async function moderateItem(req, res) {
  try {
    const itemId = parseInt(req.params.id, 10);
    const { action, reason } = req.body; // 'CLOSE' or 'DELETE'

    const [itemRows] = await pool.query('SELECT id, title, reporter_id FROM items WHERE id = ? LIMIT 1', [itemId]);
    if (itemRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (action === 'DELETE') {
      await pool.query('DELETE FROM items WHERE id = ?', [itemId]);
      await logAudit({
        userId: req.user.id,
        action: 'ADMIN_ITEM_DELETED',
        entityType: 'ITEM',
        entityId: itemId,
        req,
        details: `Deleted item #${itemId}. Reason: ${reason || 'Inappropriate content'}`
      });
      return res.status(200).json({ success: true, message: 'Item record permanently deleted.' });
    } else {
      await pool.query("UPDATE items SET status = 'CLOSED' WHERE id = ?", [itemId]);
      await logAudit({
        userId: req.user.id,
        action: 'ADMIN_ITEM_CLOSED',
        entityType: 'ITEM',
        entityId: itemId,
        req,
        details: `Closed item #${itemId}. Reason: ${reason || 'Administrative moderation'}`
      });
      return res.status(200).json({ success: true, message: 'Item status set to CLOSED.' });
    }
  } catch (error) {
    console.error('[Moderate Item Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to moderate item' });
  }
}

module.exports = {
  getAdminMetrics,
  getUsers,
  toggleUserStatus,
  getAuditLogs,
  moderateItem
};
