import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeftIcon,
    DocumentArrowDownIcon,
} from "@heroicons/react/24/outline";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";
import LoadingSpinner from "../../components/common/LoadingSpinner";

import { DefaultButton, DangerButton, SuccessButton, SecondaryButton, PrimaryButton } from "../../components/button";

import DataTableStatusBadge from "../../components/datatable/DataTableStatusBadge";

import useAuth from "../../hooks/useAuth";
import useReportSubmissions from "../../hooks/useReportSubmissions";
import useModal from "../../hooks/useModal";
import { useDialog } from "../../components/dialog";

import ReportSubmissionModal from "../../components/report-submissions/ReportSubmissionModal";

function displayValue(value) {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    return String(value);
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleString();
}

function InformationItem({ label, value }) {
    return (
        <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
                {label}
            </p>

            <p className="mt-1 break-words text-sm font-medium text-slate-800">
                {displayValue(value)}
            </p>
        </div>
    );
}

function InformationSection({ title, children }) {
    return (
        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-slate-800">
                {title}
            </h3>

            {children}
        </section>
    );
}

function SubmissionStatus({ status }) {
    const statuses = {
        submitted: {
            label: "Submitted",
            variant: "info",
        },
        under_review: {
            label: "Under Review",
            variant: "warning",
        },
        accepted: {
            label: "Accepted",
            variant: "success",
        },
        returned: {
            label: "Returned for Revision",
            variant: "danger",
        },
    };

    const current = statuses[status] ?? {
        label: status ?? "Unknown",
        variant: "secondary",
    };

    return (
        <DataTableStatusBadge
            label={current.label}
            variant={current.variant}
        />
    );
}

export default function ReportSubmissionDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { hasPermission } = useAuth();
    const dialog = useDialog();

    const {
        show,
        file,
        startReview,
        review,
    } = useReportSubmissions();

    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [reviewRemarks, setReviewRemarks] = useState("");

    const resubmitModal = useModal();

    const canCreate = hasPermission("report_submissions.create");
    const canReview = hasPermission("report_submissions.review");

    const showRef = useRef(show);

    showRef.current = show;

    const refresh = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await showRef.current(id);

            setSubmission(response.data);
        } catch (err) {
            console.error(
                "Unable to load report submission:",
                err
            );

            setError(
                err.response?.data?.message ??
                "Unable to load report submission."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    async function handleViewVersion(version) {
        const pdfWindow = window.open("about:blank", "_blank");

        try {
            const blob = await file(submission.id, version.id);

            const pdfBlob = new Blob([blob], {
                type: "application/pdf",
            });

            const objectUrl = URL.createObjectURL(pdfBlob);

            if (pdfWindow) {
                pdfWindow.location.href = objectUrl;
            } else {
                const link = document.createElement("a");

                link.href = objectUrl;
                link.download = version.filename ?? "report.pdf";

                document.body.appendChild(link);
                link.click();
                link.remove();
            }

            window.setTimeout(() => {
                URL.revokeObjectURL(objectUrl);
            }, 60000);
        } catch (err) {
            pdfWindow?.close();

            console.error(
                "Unable to open report PDF:",
                err
            );

            setActionError(
                err.response?.data?.message ??
                "Unable to open the report PDF."
            );
        }
    }

    async function handleStartReview() {
        await dialog.confirm({
            title: "Start Report Review",
            message: `Start reviewing "${submission.title}"?`,

            confirmText: "Start Review",
            confirmColor: "blue",

            action: () => startReview(id),

            loading: "Starting report review...",
            success: "Report review started successfully.",

            error: error =>
                error.response?.data?.message ??
                "Unable to start the report review.",

            onSuccess: refresh,
        });
    }

    async function handleReview(action) {
        if (action === "returned" && !reviewRemarks.trim()) {
            setActionError("Remarks are required when returning a report for revision.");
            return;
        }

        setActionError("");

        await dialog.confirm({
            title: action === "accepted"
                ? "Accept Report"
                : "Return Report for Revision",
            message: action === "accepted"
                ? `Accept "${submission.title}"?`
                : `Return "${submission.title}" for revision?`,
            confirmText: action === "accepted" ? "Accept" : "Return for Revision",
            confirmColor: action === "accepted" ? "green" : "red",
            action: () =>
                review({
                    id,
                    data: {
                        action,
                        remarks: reviewRemarks.trim(),
                    },
                }),
            loading: action === "accepted"
                ? "Accepting report..."
                : "Returning report...",
            success: action === "accepted"
                ? "Report accepted successfully."
                : "Report returned for revision.",
            error: error =>
                error.response?.data?.message ?? "Unable to process the review.",
            onSuccess: async () => {
                setReviewRemarks("");
                setActionError("");
                await refresh();
            },
        });
    }

    const latestVersion = submission?.latest_version;

    return (
        <PageContainer>
            <PageHeader />

            <div className="mb-4">
                <DefaultButton
                    onClick={() => navigate("/report-submissions")}
                    icon={ArrowLeftIcon}
                    size="xs"
                >
                    Back to Report Submissions
                </DefaultButton>
            </div>

            {error && (
                <div
                    role="alert"
                    className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            {loading && !submission && (
                <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500">
                    <LoadingSpinner text="Loading report submission..." />
                </div>
            )}

            {submission && (
                <div className="space-y-5">

                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className="text-xl font-semibold text-slate-800">
                                {submission.title}
                            </h2>

                            <SubmissionStatus
                                status={submission.status}
                            />
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                            Report submission details
                        </p>
                    </div>

                    <InformationSection title="Submission Information">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <InformationItem
                                label="Barangay"
                                value={submission.barangay?.barangay}
                            />

                            <InformationItem
                                label="Report Type"
                                value={submission.report_type}
                            />

                            <InformationItem
                                label="Reporting Period"
                                value={submission.reporting_period}
                            />

                            <InformationItem
                                label="Status"
                                value={submission.status?.replaceAll("_", " ")}
                            />

                            <InformationItem
                                label="Submitted By"
                                value={submission.submitter?.name}
                            />

                            <InformationItem
                                label="Date Submitted"
                                value={formatDate(submission.created_at)}
                            />
                        </div>

                        {submission.remarks && (
                            <div className="mt-4 border-t border-slate-100 pt-4">
                                <p className="text-xs font-medium text-slate-500">
                                    Submission Remarks
                                </p>

                                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                                    {submission.remarks}
                                </p>
                            </div>
                        )}
                    </InformationSection>

                    <InformationSection title="Latest Report PDF">
                        {latestVersion ? (
                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <DocumentArrowDownIcon className="h-8 w-8 shrink-0 text-red-600" />

                                    <div className="min-w-0">
                                        <p className="break-words text-sm font-medium text-slate-800">
                                            {latestVersion.filename ?? "Report PDF"}
                                        </p>

                                        <p className="text-xs text-slate-500">
                                            Version {latestVersion.version_number}
                                            {" · "}
                                            Uploaded {latestVersion.created_at_label}
                                        </p>
                                    </div>
                                </div>

                                <DefaultButton
                                    type="button"
                                    onClick={() => handleViewVersion(latestVersion)}
                                    size="sm"
                                >
                                    View PDF
                                </DefaultButton>
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500">
                                No PDF version is available.
                            </p>
                        )}
                    </InformationSection>

                    <InformationSection title="Version History">
                        {submission.versions?.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 text-sm">
                                    <thead>
                                        <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                                            <th className="px-3 py-2">Version</th>
                                            <th className="px-3 py-2">Filename</th>
                                            <th className="px-3 py-2">Uploaded By</th>
                                            <th className="px-3 py-2">Date Uploaded</th>
                                            <th className="px-3 py-2 text-right">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {submission.versions.map((version) => (
                                            <tr key={version.id}>
                                                <td className="px-3 py-3 font-medium text-slate-800">
                                                    Version {version.version_number}
                                                </td>

                                                <td className="px-3 py-3 break-words text-slate-700">
                                                    {version.filename}
                                                </td>

                                                <td className="px-3 py-3 text-slate-700">
                                                    {version.uploader?.name ?? "—"}
                                                </td>

                                                <td className="px-3 py-3 text-slate-700">
                                                    {version.created_at_label}
                                                </td>

                                                <td className="px-3 py-3 text-right">
                                                    <DefaultButton
                                                        type="button"
                                                        onClick={() => handleViewVersion(version)}
                                                        size="xs"
                                                    >
                                                        View PDF
                                                    </DefaultButton>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500">
                                No version history available.
                            </p>
                        )}
                    </InformationSection>

                    <InformationSection title="Review History">
                        {submission.reviews?.length > 0 ? (
                            <div className="space-y-4">
                                {submission.reviews.map((item) => (
                                    <div
                                        key={item.id}
                                        className="rounded-lg border border-slate-200 p-3"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-semibold capitalize text-slate-800">
                                                    {item.action}
                                                </span>

                                                <span className="text-xs text-slate-500">
                                                    Version {item.version_number ?? "—"}
                                                </span>
                                            </div>

                                            <span className="text-xs text-slate-500">
                                                {item.created_at_label}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Reviewed by {item.reviewer?.name ?? "—"}
                                        </p>

                                        {item.remarks && (
                                            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                                                {item.remarks}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500">
                                No review history available.
                            </p>
                        )}
                    </InformationSection>

                    {canReview && submission.status === "submitted" && (
                        <InformationSection title="LGU Review">
                            <p className="mb-4 text-sm text-slate-600">
                                Start reviewing this report submission. Once the review begins, you can accept it or return it for revision.
                            </p>

                            <PrimaryButton
                                onClick={handleStartReview}
                                disabled={actionLoading}
                            >
                                {actionLoading ? "Please wait..." : "Start Review"}
                            </PrimaryButton>
                        </InformationSection>
                    )}
                    
                    {canReview && submission.status === "under_review" && (
                        <InformationSection title="Review Decision">
                            <div className="space-y-3">
                                <div>
                                    <label
                                        htmlFor="review-remarks"
                                        className="mb-1 block text-sm font-medium text-slate-700"
                                    >
                                        Review Remarks
                                    </label>

                                    <textarea
                                        id="review-remarks"
                                        value={reviewRemarks}
                                        onChange={(event) => setReviewRemarks(event.target.value)}
                                        rows={4}
                                        placeholder="Enter feedback or observations..."
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                    />

                                    <p className="mt-1 text-xs text-slate-500">
                                        Remarks are required when returning a report for revision.
                                    </p>

                                    {actionError && (
                                        <div
                                            role="alert"
                                            className="mt-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                                        >
                                            {actionError}
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <SuccessButton
                                        onClick={() => handleReview("accepted")}
                                        disabled={actionLoading}
                                    >
                                        {actionLoading ? "Please wait..." : "Accept Report"}
                                    </SuccessButton>
                                    <DangerButton
                                        type="button"
                                        onClick={() => handleReview("returned")}
                                        disabled={actionLoading}
                                    >
                                        Return for Revision
                                    </DangerButton>
                                </div>
                            </div>
                        </InformationSection>
                    )}

                    {canCreate && !canReview && submission.status === "returned" && (
                        <InformationSection title="Resubmit Report">
                            <p className="mb-4 text-sm text-slate-600">
                                This report was returned for revision. Upload a corrected PDF to create a new version while preserving the previous versions and review history.
                            </p>

                            <PrimaryButton
                                onClick={resubmitModal.show}
                            >
                                Upload Corrected Report
                            </PrimaryButton>
                        </InformationSection>
                    )}

                    <ReportSubmissionModal
                        open={resubmitModal.open}
                        submission={submission}
                        onClose={resubmitModal.hide}
                        onSuccess={refresh}
                    />

                </div>
            )}
        </PageContainer>
    );
}
