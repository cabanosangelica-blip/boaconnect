import api from "../api/axios";

const endpoint = "/notifications";

const notificationService = {
    index(params = {}) {
        return api.get(endpoint, { params });
    },

    unreadCount() {
        return api.get(`${endpoint}/unread-count`);
    },

    markAsRead(id) {
        return api.patch(`${endpoint}/${id}/read`);
    },

    markAllAsRead() {
        return api.patch(`${endpoint}/read-all`);
    },

    destroy(id) {
        return api.delete(`${endpoint}/${id}`);
    },
};

export default notificationService;
