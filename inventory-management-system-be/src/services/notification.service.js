const prisma = require("../config/prisma");

const createNotification = async ({ title, message, type }) => {
  return prisma.notification.create({
    data: {
      title,
      message,
      type,
    },
  });
};

const getNotifications = async () => {
  return prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
  });
};

const markAsRead = async (id) => {
  return prisma.notification.update({
    where: { id },
    data: { isRead: true },
  });
};

module.exports = {
  createNotification,
  getNotifications,
  markAsRead,
};