const Notification = require('../models/Notification');

exports.getNotifications = async (req, res, next) => {
  try {
    const notifications = Notification.findAllByUser(req.user.id);
    res.json({
      success: true,
      notifications
    });
  } catch (err) {
    next(err);
  }
};

exports.markRead = async (req, res, next) => {
  try {
    const id = req.params.id;
    const notification = Notification.findById(id, req.user.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    const updated = Notification.markAsRead(id, req.user.id);
    res.json({
      success: true,
      message: 'Notification marked as read.',
      notification: updated
    });
  } catch (err) {
    next(err);
  }
};

exports.markAllRead = async (req, res, next) => {
  try {
    Notification.markAllAsRead(req.user.id);
    res.json({
      success: true,
      message: 'All notifications marked as read.'
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteNotification = async (req, res, next) => {
  try {
    const id = req.params.id;
    const notification = Notification.findById(id, req.user.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    Notification.delete(id, req.user.id);
    res.json({
      success: true,
      message: 'Notification deleted.'
    });
  } catch (err) {
    next(err);
  }
};
