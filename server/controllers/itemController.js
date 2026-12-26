const pool = require('../config/db');
const { validateItemInput } = require('../validators/itemValidator');
const { logAudit } = require('../services/auditService');
const { findPotentialMatches } = require('../services/matchingService');

/**
 * Search and browse items with filters and pagination
 * Enforces strict privacy: reporter email and phone are NEVER returned.
 */
async function searchItems(req, res) {
  try {
    const {
      type,
      category_id,
      location_id,
      status,
      keyword,
      date_from,
      date_to,
      page = 1,
      limit = 12
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (type && ['LOST', 'FOUND'].includes(type.toUpperCase())) {
      conditions.push('i.item_type = ?');
      params.push(type.toUpperCase());
    }

    if (category_id && !isNaN(parseInt(category_id, 10))) {
      conditions.push('i.category_id = ?');
      params.push(parseInt(category_id, 10));
    }

    if (location_id && !isNaN(parseInt(location_id, 10))) {
      conditions.push('i.location_id = ?');
      params.push(parseInt(location_id, 10));
    }

    if (status) {
      conditions.push('i.status = ?');
      params.push(status);
    } else {
      // By default hide CLOSED records from general public search unless explicitly requested
      conditions.push("i.status != 'CLOSED'");
    }

    if (keyword && keyword.trim()) {
      const searchTerm = `%${keyword.trim()}%`;
      conditions.push('(i.title LIKE ? OR i.description LIKE ? OR i.specific_location LIKE ?)');
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (date_from) {
      conditions.push('i.event_date >= ?');
      params.push(date_from);
    }
    if (date_to) {
      conditions.push('i.event_date <= ?');
      params.push(date_to);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Total Count
    const countSql = `SELECT COUNT(*) AS total FROM items i ${whereClause}`;
    const [[{ total }]] = await pool.query(countSql, params);

    // Fetch Records with joined metadata (NO private user details)
    const dataSql = `
      SELECT i.id, i.title, i.item_type, i.category_id, i.location_id, 
             i.specific_location, i.description, i.event_date, i.event_time, 
             i.status, i.storage_custody, i.reporter_id, i.created_at,
             c.name AS category_name, c.icon AS category_icon,
             l.name AS location_name, l.campus_zone,
             u.full_name AS reporter_name, u.department AS reporter_dept, r.name AS reporter_role,
             img.image_url
      FROM items i
      JOIN categories c ON i.category_id = c.id
      JOIN locations l ON i.location_id = l.id
      JOIN users u ON i.reporter_id = u.id
      JOIN roles r ON u.role_id = r.id
      LEFT JOIN item_images img ON i.id = img.item_id AND img.is_primary = 1
      ${whereClause}
      ORDER BY i.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const [items] = await pool.query(dataSql, [...params, limitNum, offset]);

    return res.status(200).json({
      success: true,
      data: items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('[Search Items Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to search items' });
  }
}

/**
 * Get single item details by ID
 * Privacy-First: Personal contact details are only unlocked if the requester is the reporter, 
 * an approved claimant, or authorized staff.
 */
async function getItemById(req, res) {
  try {
    const itemId = parseInt(req.params.id, 10);
    if (isNaN(itemId)) {
      return res.status(400).json({ success: false, message: 'Invalid item ID' });
    }

    const [rows] = await pool.query(
      `SELECT i.id, i.title, i.item_type, i.category_id, i.location_id, 
              i.specific_location, i.description, i.event_date, i.event_time, 
              i.status, i.storage_custody, i.custody_details, i.reporter_id, i.created_at,
              c.name AS category_name, c.icon AS category_icon,
              l.name AS location_name, l.campus_zone,
              u.full_name AS reporter_name, u.email AS raw_reporter_email, 
              u.department AS reporter_dept, r.name AS reporter_role
       FROM items i
       JOIN categories c ON i.category_id = c.id
       JOIN locations l ON i.location_id = l.id
       JOIN users u ON i.reporter_id = u.id
       JOIN roles r ON u.role_id = r.id
       WHERE i.id = ? LIMIT 1`,
      [itemId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item record not found' });
    }

    const item = rows[0];

    // Fetch images
    const [images] = await pool.query(
      'SELECT id, image_url, is_primary FROM item_images WHERE item_id = ? ORDER BY is_primary DESC, created_at ASC',
      [itemId]
    );
    item.images = images;

    // Check caller identity & privacy permissions
    let canViewReporterContact = false;
    let userClaimStatus = null;
    let isOwner = false;

    if (req.user) {
      isOwner = req.user.id === item.reporter_id;
      const isStaffOrAdmin = ['ADMIN', 'SECURITY_STAFF'].includes(req.user.role);

      if (isOwner || isStaffOrAdmin) {
        canViewReporterContact = true;
      } else {
        // Check if caller has an approved contact request for this item
        const [claimRows] = await pool.query(
          'SELECT status FROM contact_requests WHERE item_id = ? AND requester_id = ? LIMIT 1',
          [itemId, req.user.id]
        );
        if (claimRows.length > 0) {
          userClaimStatus = claimRows[0].status;
          if (claimRows[0].status === 'APPROVED') {
            canViewReporterContact = true;
          }
        }
      }
    }

    // Sanitize response according to privacy authorization
    const sanitizedItem = {
      ...item,
      is_owner: isOwner,
      user_claim_status: userClaimStatus,
      // Only reveal institutional email if authorized
      reporter_email: canViewReporterContact ? item.raw_reporter_email : null,
      contact_unlocked: canViewReporterContact,
      // The exact locker or desk stays private until a claim is approved
      custody_details: canViewReporterContact ? item.custody_details : null
    };
    delete sanitizedItem.raw_reporter_email;

    // Retrieve potential matches
    const matches = await findPotentialMatches(item);
    sanitizedItem.potential_matches = matches;

    return res.status(200).json({ success: true, data: sanitizedItem });
  } catch (error) {
    console.error('[Get Item Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve item details' });
  }
}

/**
 * Report a new Lost or Found item
 */
async function createItem(req, res) {
  try {
    const validation = validateItemInput(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0],
        errors: validation.errors
      });
    }

    const {
      title,
      item_type,
      category_id,
      location_id,
      specific_location,
      description,
      event_date,
      event_time,
      storage_custody,
      custody_details,
      identifying_notes
    } = req.body;

    // Insert item
    const [result] = await pool.query(
      `INSERT INTO items 
       (title, item_type, category_id, location_id, specific_location, description, 
        event_date, event_time, status, storage_custody, custody_details, identifying_notes, reporter_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?, ?)`,
      [
        title.trim(),
        item_type.toUpperCase(),
        parseInt(category_id, 10),
        parseInt(location_id, 10),
        specific_location ? specific_location.trim() : null,
        description.trim(),
        event_date,
        event_time ? event_time.trim() : null,
        storage_custody || 'SAFELY_WITH_ME',
        custody_details ? custody_details.trim() : null,
        identifying_notes ? identifying_notes.trim() : null,
        req.user.id
      ]
    );

    const newItemId = result.insertId;

    // Handle image upload if provided
    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
      await pool.query(
        'INSERT INTO item_images (item_id, image_url, is_primary) VALUES (?, ?, 1)',
        [newItemId, imageUrl]
      );
    }

    // Log Audit
    await logAudit({
      userId: req.user.id,
      action: 'ITEM_CREATE',
      entityType: 'ITEM',
      entityId: newItemId,
      req,
      details: `Reported ${item_type} item: ${title.trim()}`
    });

    // Check potential matches and dispatch notification if a strong match exists
    const itemForMatching = {
      id: newItemId,
      title: title.trim(),
      item_type: item_type.toUpperCase(),
      category_id: parseInt(category_id, 10),
      location_id: parseInt(location_id, 10),
      description: description.trim(),
      event_date
    };

    findPotentialMatches(itemForMatching).then(async matches => {
      if (matches.length > 0 && matches[0].matchScore >= 70) {
        const topMatch = matches[0];
        // Notify current reporter
        await pool.query(
          `INSERT INTO notifications (user_id, type, title, message, link_url)
           VALUES (?, 'POSSIBLE_MATCH', 'Potential Item Match Found', ?, ?)`,
          [
            req.user.id,
            `Your ${item_type} report "${title.trim()}" has a ${topMatch.matchScore}% similarity with "${topMatch.title}".`,
            `/items/${topMatch.id}`
          ]
        );
      }
    }).catch(err => console.error('[Match Background Notification Error]:', err.message));

    return res.status(201).json({
      success: true,
      message: `Your ${item_type.toLowerCase()} item report has been submitted successfully.`,
      data: {
        id: newItemId,
        title: title.trim(),
        item_type: item_type.toUpperCase(),
        image_url: imageUrl
      }
    });
  } catch (error) {
    console.error('[Create Item Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to create item report' });
  }
}

/**
 * Update item status (Reporter, Admin, or Security Staff)
 */
async function updateItemStatus(req, res) {
  try {
    const itemId = parseInt(req.params.id, 10);
    const { status } = req.body;

    const validStatuses = ['ACTIVE', 'CLAIM_REQUESTED', 'CLAIM_APPROVED', 'RECOVERY_IN_PROGRESS', 'RECOVERED', 'CLOSED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status specified.' });
    }

    const [rows] = await pool.query('SELECT reporter_id, title FROM items WHERE id = ? LIMIT 1', [itemId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const item = rows[0];
    const isOwner = req.user.id === item.reporter_id;
    const isAuthorizedStaff = ['ADMIN', 'SECURITY_STAFF'].includes(req.user.role);

    if (!isOwner && !isAuthorizedStaff) {
      return res.status(403).json({ success: false, message: 'Unauthorized to update this item.' });
    }

    await pool.query('UPDATE items SET status = ? WHERE id = ?', [status, itemId]);

    await logAudit({
      userId: req.user.id,
      action: 'ITEM_STATUS_UPDATE',
      entityType: 'ITEM',
      entityId: itemId,
      req,
      details: `Status changed to ${status}`
    });

    return res.status(200).json({
      success: true,
      message: `Item status updated to ${status}.`
    });
  } catch (error) {
    console.error('[Update Status Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to update item status' });
  }
}

/**
 * Retrieve items reported by authenticated user
 */
async function getUserReports(req, res) {
  try {
    const [items] = await pool.query(
      `SELECT i.id, i.title, i.item_type, i.category_id, i.location_id, 
              i.specific_location, i.description, i.event_date, i.event_time, 
              i.status, i.storage_custody, i.custody_details, i.created_at,
              c.name AS category_name, c.icon AS category_icon,
              l.name AS location_name,
              img.image_url,
              (SELECT COUNT(*) FROM contact_requests cr WHERE cr.item_id = i.id) AS claim_count
       FROM items i
       JOIN categories c ON i.category_id = c.id
       JOIN locations l ON i.location_id = l.id
       LEFT JOIN item_images img ON i.id = img.item_id AND img.is_primary = 1
       WHERE i.reporter_id = ?
       ORDER BY i.created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    console.error('[Get User Reports Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve your reports' });
  }
}

/**
 * Get potential algorithmic matches for an item
 */
async function getItemMatches(req, res) {
  try {
    const itemId = parseInt(req.params.id, 10);
    const [rows] = await pool.query('SELECT * FROM items WHERE id = ? LIMIT 1', [itemId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    const matches = await findPotentialMatches(rows[0]);
    return res.status(200).json({ success: true, data: matches });
  } catch (error) {
    console.error('[Get Item Matches Error]:', error);
    return res.status(500).json({ success: false, message: 'Failed to calculate matches' });
  }
}

module.exports = {
  searchItems,
  getItemById,
  createItem,
  updateItemStatus,
  getUserReports,
  getItemMatches
};
