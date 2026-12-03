import FormModal from "../modal/FormModal";

import ReportSubmissionForm from "./ReportSubmissionForm";

import useReportSubmissionForm from "../../hooks/useReportSubmissionForm";

export default function ReportSubmissionModal({
    open,
    submission = null,
    mode,
    onClose,
    onSuccess,
}) {
    const currentMode = mode ?? (
        submission ? "resubmit" : "create"
    );

    const isEditing = currentMode === "edit";
    const isResubmission = currentMode === "resubmit";

    const {
        form,
        reportTypes,
        reportTypesLoading,
        handleSubmit,
    } = useReportSubmissionForm({
        open,
        submission,
        mode: currentMode,
        onClose,
        onSuccess,
    });

    return (
        <FormModal
            open={open}
            onClose={onClose}
            form={form}
            processing={form.processing}
            title={
                isEditing
                    ? "Edit Report Submission"
                    : isResubmission
                        ? "Resubmit Report"
                        : "Submit Report"
            }
            subtitle={
                isEditing
                    ? "Update the report information before LGU review."
                    : isResubmission
                        ? "Upload a corrected PDF version of the returned report."
                        : "Submit a generated PDF report to the LGU for review."
            }
            submitLabel={
                isEditing
                    ? "Save Changes"
                    : isResubmission
                        ? "Submit Revised Report"
                        : "Submit Report"
            }
            onSubmit={handleSubmit}
            size="lg"
        >
            <ReportSubmissionForm
                submission={submission}
                reportTypes={reportTypes}
                reportTypesLoading={reportTypesLoading}
                isEditing={isEditing}
                isResubmission={isResubmission}
            />
        </FormModal>
    );
}
