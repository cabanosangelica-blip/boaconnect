import api from "../api/axios";

const endpoint = "/document-types";

const documentTypeService = {

    index(params = {}) {

        return api.get(

            endpoint,

            {

                params,

            }

        );

    },

    show(id) {

        return api.get(

            `${endpoint}/${id}`

        );

    },

    store(data) {

        return api.post(

            endpoint,

            data

        );

    },

    update(id, data) {

        return api.put(

            `${endpoint}/${id}`,

            data

        );

    },

    destroy(id) {

        return api.delete(

            `${endpoint}/${id}`

        );

    },

    available(residentId = null) {
        return api.get(`${endpoint}/available`, {
            params: residentId
                ? { resident_id: residentId }
                : {},
        });
    },

};

export default documentTypeService;