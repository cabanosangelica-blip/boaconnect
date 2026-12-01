import { useEffect, useState } from "react";

import useDataTable from "./useDataTable";
import * as ResidentAPI from "../api/residents.api";

export default function useDemographicResidents(filters = {}) {
    const [residents, setResidents] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);

    const table = useDataTable({
        sort: "last_name",
        direction: "asc",
    });

    useEffect(() => {
        fetchResidents();
    }, [filters, table.requestParams]);

    async function fetchResidents() {
        setLoading(true);

        try {
            const response =
                await ResidentAPI.getDemographicResidents({
                    ...filters,
                    ...table.requestParams,
                });

            setResidents(response.data.data);
            setPagination(response.data.meta);
        } catch (error) {
            console.error(
                "Failed to fetch demographic residents:",
                error
            );

            setResidents([]);
            setPagination({});
        } finally {
            setLoading(false);
        }
    }

    return {
        residents,
        loading,
        pagination,
        refresh: fetchResidents,
        table,
    };
}
