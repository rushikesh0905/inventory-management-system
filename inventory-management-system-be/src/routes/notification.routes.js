const express = require("express");
const { getAllNotifications, markNotificationAsRead } = require("../controllers/notification.controller");

const router = express.Router();

// GET /api/notifications
router.get("/", getAllNotifications);

// PATCH /api/notifications/:id/read
router.patch("/:id/read", markNotificationAsRead);

module.exports = router;