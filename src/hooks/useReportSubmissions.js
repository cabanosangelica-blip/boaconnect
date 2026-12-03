import {
    useCallback,
    useEffect,
    useState,
} from "react";

import useDataTable from "./useDataTable";
import reportSubmissionService from "../services/reportSubmissionService";

export default function useReportSubmissions() {
    const [submissions, setSubmissions] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(false);

    const table = useDataTable({
        sort: "created_at",
        direction: "desc",
    });

    const fetchSubmissions = useCallback(async () => {
        setLoading(true);

        try {
            const response = await reportSubmissionService.index(
                table.requestParams
            );

            setSubmissions(response.data.data);
            setPagination(response.data.meta);
        } catch (error) {
            console.error(
                "Unable to fetch report submissions:",
                error
            );
        } finally {
            setLoading(false);
        }
    }, [table.requestParams]);

    useEffect(() => {
        fetchSubmissions();
    }, [fetchSubmissions]);

    async function store(payload) {
        const response = await reportSubmissionService.create(payload);

        await fetchSubmissions();

        return response.data;
    }

    async function resubmit({ id, data }) {
        const response = await reportSubmissionService.resubmit(
            id,
            data
        );

        await fetchSubmissions();

        return response.data;
    }

    async function startReview(id) {
        const response = await reportSubmissionService.startReview(id);

        await fetchSubmissions();

        return response.data;
    }

    async function review({ id, data }) {
        const response = await reportSubmissionService.review(
            id,
            data
        );

        await fetchSubmissions();

        return response.data;
    }

    async function show(id) {
        const response = await reportSubmissionService.show(id);

        return response.data;
    }

    async function update({ id, data }) {
        const response = await reportSubmissionService.update(
            id,
            data
        );

        await fetchSubmissions();

        return response.data;
    }

    async function remove(id) {
        const response = await reportSubmissionService.delete(id);

        await fetchSubmissions();

        return response.data;
    }

    async function file(submissionId, versionId) {
        const response = await reportSubmissionService.file(
            submissionId,
            versionId
        );

        return response.data;
    }

    return {
        submissions,
        loading,
        pagination,
        table,

        refresh: fetchSubmissions,

        store,
        update,
        remove,
        resubmit,
        startReview,
        review,
        show,
        file,
    };
}
