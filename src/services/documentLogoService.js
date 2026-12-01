import api from "../api/axios";

const documentLogoService = {
    index(params = {}) {
        return api.get("/document-logos", { params });
    },

    show(id) {
        return api.get(`/document-logos/${id}`);
    },

    create(data) {
        return api.post("/document-logos", data);
    },

    update(id, data) {
        // Laravel method spoofing for multipart updates.
        if (data instanceof FormData) {
            data.append("_method", "PUT");

            return api.post(`/document-logos/${id}`, data);
        }

        return api.put(`/document-logos/${id}`, data);
    },

    activate(id) {
        return api.patch(`/document-logos/${id}/activate`);
    },

    deactivate(id) {
        return api.patch(`/document-logos/${id}/deactivate`);
    },

    delete(id) {
        return api.delete(`/document-logos/${id}`);
    },

    image(id) {
        return api.get(`/document-logos/${id}/image`, {
            responseType: "blob",
        });
    },
};

export default documentLogoService;
