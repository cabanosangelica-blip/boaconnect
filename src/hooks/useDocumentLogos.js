import {
    useCallback,
    useEffect,
    useState,
} from "react";

import useDataTable from "./useDataTable";
import documentLogoService from "../services/documentLogoService";

export default function useDocumentLogos() {
    const [documentLogos, setDocumentLogos] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(false);

    const table = useDataTable({
        sort: "created_at",
        direction: "desc",
    });

    const fetchDocumentLogos = useCallback(async () => {
        setLoading(true);

        try {
            const response = await documentLogoService.index(
                table.requestParams
            );

            setDocumentLogos(response.data.data);
            setPagination(response.data.meta);
        } catch (error) {
            console.error(
                "Unable to fetch document logos:",
                error
            );
        } finally {
            setLoading(false);
        }
    }, [table.requestParams]);

    useEffect(() => {
        fetchDocumentLogos();
    }, [fetchDocumentLogos]);

    async function store(payload) {
        const response = await documentLogoService.create(payload);

        await fetchDocumentLogos();

        return response.data;
    }

    async function update({ id, data }) {
        const response = await documentLogoService.update(id, data);

        await fetchDocumentLogos();

        return response.data;
    }

    async function remove(id) {
        await documentLogoService.delete(id);

        await fetchDocumentLogos();
    }

    async function activate(id) {
        const response = await documentLogoService.activate(id);

        await fetchDocumentLogos();

        return response.data;
    }

    async function deactivate(id) {
        const response = await documentLogoService.deactivate(id);

        await fetchDocumentLogos();

        return response.data;
    }

    async function show(id) {
        const response = await documentLogoService.show(id);

        return response.data;
    }

    return {
        documentLogos,
        loading,
        pagination,
        table,

        refresh: fetchDocumentLogos,

        store,
        update,
        remove,
        activate,
        deactivate,
        show,
    };
}
