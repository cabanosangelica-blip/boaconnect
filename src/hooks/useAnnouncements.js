import {
    useCallback,
    useEffect,
    useState,
} from "react";

import useDataTable from "./useDataTable";
import announcementService from "../services/announcementService";

export default function useAnnouncements() {
    const [announcements, setAnnouncements] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(false);

    const table = useDataTable({
        sort: "created_at",
        direction: "desc",
    });

    const fetchAnnouncements = useCallback(async () => {
        setLoading(true);

        try {
            const response = await announcementService.index(
                table.requestParams
            );

            setAnnouncements(response.data.data);
            setPagination(response.data.meta);
        } catch (error) {
            console.error("Unable to fetch announcements:", error);
        } finally {
            setLoading(false);
        }
    }, [table.requestParams]);

    useEffect(() => {
        fetchAnnouncements();
    }, [fetchAnnouncements]);

    async function store(payload) {
        const response = await announcementService.create(payload);

        await fetchAnnouncements();

        return response.data;
    }

    async function update({ id, data }) {
        const response = await announcementService.update(id, data);

        await fetchAnnouncements();

        return response.data;
    }

    async function remove(id) {
        await announcementService.delete(id);

        await fetchAnnouncements();
    }

    async function publish(id) {
        const response = await announcementService.publish(id);

        await fetchAnnouncements();

        return response.data;
    }

    async function archive(id) {
        const response = await announcementService.archive(id);

        await fetchAnnouncements();

        return response.data;
    }

    async function show(id) {
        const response = await announcementService.show(id);

        return response.data;
    }

    return {
        announcements,
        loading,
        pagination,
        table,

        refresh: fetchAnnouncements,

        store,
        update,
        remove,
        publish,
        archive,
        show,
    };
}
