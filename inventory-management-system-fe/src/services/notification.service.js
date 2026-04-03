import { apiClient } from "./api";

export const notificationService = {
  getNotifications: async () => {
    const res = await apiClient("/notifications", {
      method: "GET",
    });

    const json = await res.json();

    if (!res.ok) {
      throw new Error(json.message || "Failed to fetch notifications");
    }

    return json.data || [];
  },

  // ✅ FIXED ENDPOINT — was /notifications/${id}, should be /notifications/${id}/read
  markAsRead: async (id) => {
    const res = await apiClient(`/notifications/${id}/read`, {
      method: "PATCH",
    });

    const json = await res.json();

    if (!res.ok) {
      throw new Error(json.message || "Failed to mark as read");
    }

    return json.data;
  },
};