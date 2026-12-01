
import api from "../api/axios";

const announcementService = {
    index(params = {}) {
        return api.get("/announcements", { params });
    },

    show(id) {
        return api.get(`/announcements/${id}`);
    },

    image(id) {
        return api.get(`/announcements/${id}/image`, {
            responseType: "blob",
        });
    },

    attachment(id) {
        return api.get(`/announcements/${id}/attachment`, {
            responseType: "blob",
        });
    },

    create(data) {
        return api.post("/announcements", data);
    },

    update(id, data) {
        // Laravel needs method spoofing for multipart file updates.
        if (data instanceof FormData) {
            data.append("_method", "PUT");

            return api.post(`/announcements/${id}`, data);
        }

        return api.put(`/announcements/${id}`, data);
    },

    publish(id) {
        return api.post(`/announcements/${id}/publish`);
    },

    archive(id) {
        return api.post(`/announcements/${id}/archive`);
    },

    delete(id) {
        return api.delete(`/announcements/${id}`);
    },
};

export default announcementService;
