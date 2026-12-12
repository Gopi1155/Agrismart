const mongoose = require('mongoose');
const { Notification } = require('../models/NotificationAudit');
const { memoryStore } = require('../config/db');

exports.getMyNotifications = async (req, res) => {
  try {
    let notifications = null;

    if (mongoose.connection.readyState === 1) {
      try {
        notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50);
      } catch (e) {
        notifications = null;
      }
    }

    if (!notifications) {
      const allNotifs = memoryStore.notifications || [];
      notifications = allNotifs.filter(n => String(n.userId) === String(req.user.id));
    }

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return res.json({
      success: true,
      unreadCount,
      count: notifications.length,
      data: notifications
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === 'read-all') {
      if (mongoose.connection.readyState === 1) {
        try {
          await Notification.updateMany({ userId: req.user.id }, { isRead: true });
        } catch (e) {}
      }
      (memoryStore.notifications || []).forEach(n => {
        if (String(n.userId) === String(req.user.id)) n.isRead = true;
      });
      return res.json({ success: true, message: 'All notifications marked as read' });
    }

    let notification = null;
    if (mongoose.connection.readyState === 1) {
      try {
        notification = await Notification.findOne({ _id: id, userId: req.user.id });
        if (notification) {
          notification.isRead = true;
          await notification.save();
        }
      } catch (e) {
        notification = null;
      }
    }

    if (!notification) {
      notification = (memoryStore.notifications || []).find(n => String(n._id) === String(id) && String(n.userId) === String(req.user.id));
      if (notification) {
        notification.isRead = true;
      }
    }

    return res.json({ success: true, data: notification });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
