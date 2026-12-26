const pool = require('../config/db');

async function getNotifications(req, res) {
  try {
    const [notifications] = await pool.query(
      `SELECT id, type, title, message, link_url, is_read, created_at
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 50`,
      [req.user.id]
    );

    const [[{ unread_count }]] = await pool.query(
      'SELECT COUNT(*) AS unread_count FROM notifications WHERE user_id = ? AND is_read = 0',
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      data: notifications,
      unread_count
    });
  } catch (err) {
    console.error('[Get Notifications Error]:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
}

async function markAsRead(req, res) {
  try {
    const notificationId = parseInt(req.params.id, 10);
    await pool.query(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
      [notificationId, req.user.id]
    );
    return res.status(200).json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    console.error('[Mark Read Error]:', err);
    return res.status(500).json({ success: false, message: 'Failed to update notification' });
  }
}

async function markAllAsRead(req, res) {
  try {
    await pool.query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
    return res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    console.error('[Mark All Read Error]:', err);
    return res.status(500).json({ success: false, message: 'Failed to update notifications' });
  }
}

async function getUnreadCount(req, res) {
  try {
    const [[{ unread_count }]] = await pool.query(
      'SELECT COUNT(*) AS unread_count FROM notifications WHERE user_id = ? AND is_read = 0',
      [req.user.id]
    );
    return res.status(200).json({ success: true, unread_count });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to get unread count' });
  }
}

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount
};
