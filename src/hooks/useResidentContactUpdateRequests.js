import { useEffect, useState } from "react";

import residentService from "../services/residentService";
import useDataTable from "./useDataTable";

export default function useResidentContactUpdateRequests() {

    const [requests, setRequests] = useState([]);

    const [pagination, setPagination] = useState({});

    const [loading, setLoading] = useState(true);

    const table = useDataTable({
        sort: "created_at",
        direction: "desc",
        status: "pending",
    });

    useEffect(() => {
        fetchRequests();
    }, [table.requestParams]);

    async function fetchRequests() {

        setLoading(true);

        try {

            const response = await residentService.contactUpdateRequests({
                ...table.requestParams,
            });

            setRequests(response.data.data.data);
            setPagination(response.data.meta);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }
    }

    return {
        requests,
        loading,
        pagination,
        table,
        refresh: fetchRequests,
    };
}
