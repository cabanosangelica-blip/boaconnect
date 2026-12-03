import {
    SelectField,
    TextField,
} from "../forms";

import FormGrid from "../forms/FormGrid";
import FormSection from "../forms/FormSection";

import useFormContext from "../../hooks/useFormContext";

export default function ReportSubmissionForm({
    reportTypes = [],
    reportTypesLoading = false,
    submission = null,
    isEditing = false,
    isResubmission = false,
}) {
    const {
        values,
        errors,
        setValue,
    } = useFormContext();

    function handleFileChange(event) {
        const file = event.target.files?.[0] ?? null;
        setValue("file", file);
    }

    return (
        <div className="space-y-5">

            {!isResubmission && (
                <FormSection
                    title="Report Information"
                    description={
                        isEditing
                            ? "Update the report details."
                            : "Provide the report details before uploading the generated PDF."
                    }
                >
                    <FormGrid columns={1}>

                        <SelectField
                            name="report_type_id"
                            label="Report Type"
                            value={values.report_type_id}
                            error={errors.report_type_id}
                            onChange={event =>
                                setValue(
                                    "report_type_id",
                                    event.target.value
                                )
                            }
                            options={reportTypes}
                            optionValue="value"
                            optionLabel="name"
                            placeholder="Select report type"
                            disabled={reportTypesLoading}
                            required
                        />

                        <TextField
                            name="title"
                            label="Report Title"
                            required
                        />

                        <TextField
                            name="reporting_period"
                            label="Reporting Period"
                            placeholder="e.g. January 2026 or 1st Quarter 2026"
                        />

                    </FormGrid>
                </FormSection>
            )}

            {isResubmission && submission && (
                <FormSection
                    title="Report Information"
                    description="You are submitting a corrected version of this report."
                >
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
                        <div>
                            <p className="text-xs text-slate-500">
                                Report Title
                            </p>
                            <p className="text-sm font-medium text-slate-800">
                                {submission.title}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">
                                Report Type
                            </p>
                            <p className="text-sm font-medium text-slate-800">
                                {submission.report_type ?? "—"}
                            </p>
                        </div>

                        {submission.reporting_period && (
                            <div>
                                <p className="text-xs text-slate-500">
                                    Reporting Period
                                </p>
                                <p className="text-sm font-medium text-slate-800">
                                    {submission.reporting_period}
                                </p>
                            </div>
                        )}
                    </div>
                </FormSection>
            )}

            <FormSection
                title={
                    isEditing
                        ? "Replace Uploaded PDF (Optional)"
                        : isResubmission
                            ? "Revised PDF Report"
                            : "PDF Report"
                }
                description={
                    isEditing
                        ? "Leave empty to keep the existing PDF. Uploading a replacement will create a new version. Maximum file size: 10 MB."
                        : "Upload the generated PDF report. Maximum file size: 10 MB."
                }
            >
                <div className="space-y-3">

                    {isEditing && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">
                                Current Uploaded PDF
                            </p>

                            <p className="mt-1 text-sm font-medium text-slate-800">
                                {submission?.latest_version?.filename ?? "No PDF available"}
                            </p>
                        </div>
                    )}

                    <input
                        type="file"
                        accept="application/pdf,.pdf"
                        required={!isEditing}
                        onChange={handleFileChange}
                        className="
                            block w-full text-sm text-slate-600
                            file:mr-4 file:rounded-lg file:border-0
                            file:bg-blue-50 file:px-4 file:py-2
                            file:text-sm file:font-medium
                            file:text-blue-700 hover:file:bg-blue-100
                        "
                    />

                    {values.file && (
                        <p className="text-xs text-slate-500">
                            Selected replacement: {values.file.name}
                        </p>
                    )}

                    {errors.file && (
                        <p className="text-xs text-red-600">
                            {Array.isArray(errors.file)
                                ? errors.file[0]
                                : errors.file}
                        </p>
                    )}

                </div>
            </FormSection>

            <FormSection
                title="Remarks"
                description={
                    isResubmission
                        ? "Describe the corrections made to the report."
                        : isEditing
                            ? "Update the additional information for the LGU reviewer."
                            : "Optionally provide additional information for the LGU reviewer."
                }
            >
                <div>
                    <textarea
                        id="report-submission-remarks"
                        value={values.remarks ?? ""}
                        onChange={event =>
                            setValue("remarks", event.target.value)
                        }
                        rows={4}
                        placeholder={
                            isResubmission
                                ? "Describe the corrections made..."
                                : "Enter any additional remarks..."
                        }
                        className="
                            block w-full rounded-lg border
                            border-slate-300 px-3 py-2
                            text-sm text-slate-700
                            outline-none focus:border-blue-500
                            focus:ring-2 focus:ring-blue-100
                        "
                    />

                    {errors.remarks && (
                        <p className="mt-1 text-xs text-red-600">
                            {Array.isArray(errors.remarks)
                                ? errors.remarks[0]
                                : errors.remarks}
                        </p>
                    )}
                </div>
            </FormSection>

        </div>
    );
}
