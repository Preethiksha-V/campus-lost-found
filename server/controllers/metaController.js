const pool = require('../config/db');

async function getCategories(req, res) {
  try {
    const [categories] = await pool.query(
      'SELECT id, name, icon, description FROM categories WHERE is_active = 1 ORDER BY name ASC'
    );
    return res.status(200).json({ success: true, data: categories });
  } catch (err) {
    console.error('[Get Categories Error]:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch categories' });
  }
}

async function getLocations(req, res) {
  try {
    const [locations] = await pool.query(
      'SELECT id, name, campus_zone, description FROM locations WHERE is_active = 1 ORDER BY name ASC'
    );
    return res.status(200).json({ success: true, data: locations });
  } catch (err) {
    console.error('[Get Locations Error]:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch campus locations' });
  }
}

async function getPublicStats(req, res) {
  try {
    const [[{ total_items }]] = await pool.query('SELECT COUNT(*) AS total_items FROM items');
    const [[{ lost_count }]] = await pool.query("SELECT COUNT(*) AS lost_count FROM items WHERE item_type = 'LOST'");
    const [[{ found_count }]] = await pool.query("SELECT COUNT(*) AS found_count FROM items WHERE item_type = 'FOUND'");
    const [[{ recovered_count }]] = await pool.query("SELECT COUNT(*) AS recovered_count FROM items WHERE status = 'RECOVERED'");
    const [[{ active_count }]] = await pool.query("SELECT COUNT(*) AS active_count FROM items WHERE status IN ('ACTIVE', 'CLAIM_REQUESTED')");

    // Recent 4 active public reports
    const [recentItems] = await pool.query(
      `SELECT i.id, i.title, i.item_type, i.specific_location, i.event_date, i.status,
              c.name AS category_name, c.icon AS category_icon,
              l.name AS location_name,
              img.image_url
       FROM items i
       JOIN categories c ON i.category_id = c.id
       JOIN locations l ON i.location_id = l.id
       LEFT JOIN item_images img ON i.id = img.item_id AND img.is_primary = 1
       WHERE i.status != 'CLOSED'
       ORDER BY i.created_at DESC LIMIT 4`
    );

    const recoveryRate = total_items > 0 ? Math.round((recovered_count / total_items) * 100) : 0;

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          total_items,
          lost_count,
          found_count,
          recovered_count,
          active_count,
          recovery_rate: `${recoveryRate}%`
        },
        recentItems
      }
    });
  } catch (err) {
    console.error('[Get Public Stats Error]:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch landing stats' });
  }
}

module.exports = { getCategories, getLocations, getPublicStats };
