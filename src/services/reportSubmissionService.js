
import api from "../api/axios";

const reportSubmissionService = {
    index(params = {}) {
        return api.get("/report-submissions", { params });
    },

    show(id) {
        return api.get(`/report-submissions/${id}`);
    },

    file(submissionId, versionId) {
        return api.get(
            `/report-submissions/${submissionId}/versions/${versionId}/file`,
            {
                responseType: "blob",
            },
        );
    },

    create(data) {
        return api.post("/report-submissions", data);
    },

    resubmit(id, data) {
        return api.post(`/report-submissions/${id}/resubmit`, data);
    },

    update(id, data) {
        if (data instanceof FormData) {
            data.append("_method", "PUT");

            return api.post(
                `/report-submissions/${id}`,
                data
            );
        }

        return api.put(
            `/report-submissions/${id}`,
            data
        );
    },

    delete(id) {
        return api.delete(`/report-submissions/${id}`);
    },

    startReview(id) {
        return api.post(`/report-submissions/${id}/start-review`);
    },

    review(id, data) {
        return api.post(`/report-submissions/${id}/review`, data);
    },
};

export default reportSubmissionService;
