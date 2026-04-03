const { getNotifications, markAsRead } = require("../services/notification.service");

const getAllNotifications = async (req, res) => {
  try {
    const notifications = await getNotifications();
    res.json({ data: notifications });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    await markAsRead(id);
    res.json({ message: "Notification marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllNotifications,
  markNotificationAsRead,
};