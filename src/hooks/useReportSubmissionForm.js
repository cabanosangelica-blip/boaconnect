import { useEffect } from "react";

import useForm from "./useForm";
import useOptions from "./useOptions";
import useReportSubmissions from "./useReportSubmissions";

import { useDialog } from "../components/dialog";

const initialValues = {
    report_type_id: "",
    title: "",
    reporting_period: "",
    remarks: "",
    file: null,
};

export default function useReportSubmissionForm({
    open,
    submission = null,
    mode = submission ? "resubmit" : "create",
    onClose,
    onSuccess,
} = {}) {
    const form = useForm({
        defaultValues: initialValues,
    });

    const dialog = useDialog();

    const {
        reportTypes,
        loading: reportTypesLoading,
    } = useOptions({
        only: ["reportTypes"],
    });

    const {
        store,
        update,
        resubmit,
    } = useReportSubmissions();

    const isEditing = mode === "edit";
    const isResubmission = mode === "resubmit";

    useEffect(() => {
        if (!open) {
            return;
        }

        if (isEditing && submission) {
            form.initialize({
                ...initialValues,
                report_type_id: String(submission.report_type_id ?? ""),
                title: submission.title ?? "",
                reporting_period: submission.reporting_period ?? "",
                remarks: submission.remarks ?? "",
            });

            return;
        }

        if (isResubmission) {
            form.initialize({
                ...initialValues,
                remarks: "",
            });

            return;
        }

        form.initialize(initialValues);
    }, [open, submission?.id, mode]);

    function buildFormData(values) {
        const data = new FormData();

        data.append("report_type_id", values.report_type_id);
        data.append("title", values.title);
        data.append("reporting_period", values.reporting_period ?? "");
        data.append("remarks", values.remarks ?? "");

        if (values.file) {
            data.append("file", values.file);
        }

        return data;
    }

    function buildUpdateData(values) {
        const data = new FormData();

        data.append("report_type_id", values.report_type_id);
        data.append("title", values.title);
        data.append("reporting_period", values.reporting_period ?? "");
        data.append("remarks", values.remarks ?? "");

        if (values.file) {
            data.append("file", values.file);
        }

        return data;
    }

    async function handleSubmit(event) {
        event.preventDefault();

        await dialog.confirm({
            title: isEditing
                ? "Save Report Changes"
                : isResubmission
                    ? "Submit Revised Report"
                    : "Submit Report",

            message: isEditing
                ? `Save the changes made to "${submission.title}"?`
                : isResubmission
                    ? `Upload the corrected PDF for "${submission.title}"? This will create a new report version.`
                    : "Submit this report to the LGU for review?",

            confirmText: isEditing
                ? "Save Changes"
                : isResubmission
                    ? "Submit Revised Report"
                    : "Submit Report",

            confirmColor: "blue",

            action: async () => {
                return form.submit(async values => {
                    if (isEditing) {
                        return update({
                            id: submission.id,
                            data: buildUpdateData(values),
                        });
                    }

                    if (isResubmission) {
                        return resubmit({
                            id: submission.id,
                            data: buildFormData(values),
                        });
                    }

                    return store(buildFormData(values));
                });
            },

            loading: isEditing
                ? "Updating report details..."
                : isResubmission
                    ? "Uploading revised report..."
                    : "Submitting report...",

            success: isEditing
                ? "Report details updated successfully."
                : isResubmission
                    ? "Revised report submitted successfully."
                    : "Report submitted successfully.",

            error: error =>
                error.response?.data?.message ??
                (
                    isEditing
                        ? "Failed to update report details."
                        : isResubmission
                            ? "Failed to submit revised report."
                            : "Failed to submit report."
                ),

            onSuccess: async () => {
                onSuccess?.();
                onClose?.();
            },
        });
    }

    return {
        form,
        reportTypes,
        reportTypesLoading,
        isEditing,
        isResubmission,
        loading: form.processing,
        handleSubmit,
    };
}
