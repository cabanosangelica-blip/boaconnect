import { useCallback, useEffect, useState } from "react";

import reportTypeService from "../services/reportTypeService";

import useDataTable from "./useDataTable";

export default function useReportTypes() {

    const [reportTypes, setReportTypes] = useState([]);

    const [pagination, setPagination] = useState({});

    const [loading, setLoading] = useState(false);

    const table = useDataTable({
    
        sort: "report_type",

        direction: "asc",

    });

    const fetchReportTypes = useCallback(async () => {

        setLoading(true);

        try {

            const response = await reportTypeService.index(table.requestParams);

            // console.log(response.data.meta);

            setReportTypes(response.data.data);

            setPagination(response.data.meta);

        }

        catch (error) {
            console.log(error);
        }

        finally {

            setLoading(false);

        }

    }, [table.requestParams]);

    useEffect(() => {

        fetchReportTypes();

    }, [fetchReportTypes]);

    async function store(payload) {

        const response = await reportTypeService.store(payload);

        await fetchReportTypes();

        return response.data;

    }

    async function update(payload) {

        const {

            id,

            ...values

        } = payload;

        const response = await reportTypeService.update(

            id,

            values

        );

        await fetchReportTypes();

        return response.data;

    }

    async function remove(id) {

        await reportTypeService.destroy(id);

        await fetchReportTypes();

    }

    async function show(id) {

        const response = await reportTypeService.show(id);

        return response.data;

    }

    return {

        reportTypes,

        loading,

        pagination,

        refresh: fetchReportTypes,

        store,

        update,

        remove,

        show,

        table,

    };

}