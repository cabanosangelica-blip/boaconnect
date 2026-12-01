import { useCallback, useEffect, useState } from "react";
import paymentCollectionService from "../services/paymentCollectionService";

export default function usePaymentCollectionSummary() {
    const [summary, setSummary] = useState({});
    const [loading, setLoading] = useState(false);

    const fetchSummary = useCallback(async () => {
        setLoading(true);

        try {
            const response = await paymentCollectionService.summary();

            setSummary(response.data.data ?? {});
        } catch (error) {
            console.error(
                "Unable to fetch payment collection summary:",
                error
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSummary();
    }, [fetchSummary]);

    return {
        summary,
        loading,
        refresh: fetchSummary,
    };
}
