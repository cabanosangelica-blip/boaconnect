import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    EyeIcon,
    ArrowPathIcon,
} from "@heroicons/react/24/outline";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";

import {
    DataTable,
    DataTableFilterSelect,
    DataTableStatusBadge,
} from "../../components/datatable";

import ReportSubmissionModal from "../../components/report-submissions/ReportSubmissionModal";

import useAuth from "../../hooks/useAuth";
import useReportSubmissions from "../../hooks/useReportSubmissions";
import useModal from "../../hooks/useModal";
import useBarangayOptions from "../../hooks/useBarangayOptions";

import { useDialog } from "../../components/dialog";

const STATUS_OPTIONS = [
    { value: "", name: "All Statuses" },
    { value: "submitted", name: "Submitted" },
    { value: "under_review", name: "Under Review" },
    { value: "accepted", name: "Accepted" },
    { value: "returned", name: "Returned" },
];

const STATUS_CONFIG = {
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

export default function ReportSubmissionsPage() {
    const navigate = useNavigate();

    const { user, hasPermission } = useAuth();

    const modal = useModal();
    const dialog = useDialog();

    const {
        submissions,
        loading,
        pagination,
        table,
        refresh,
        remove,
    } = useReportSubmissions();

    const {
        barangays,
        loading: barangaysLoading,
    } = useBarangayOptions();

    const [selected, setSelected] = useState(null);
    const [modalMode, setModalMode] = useState("create");

    const role = user?.roles?.[0] ?? null;

    const isMunicipalRole = [
        "Super Administrator",
        "Administrator",
    ].includes(role);

    const canCreate = hasPermission(
        "report_submissions.create"
    );

    const canReview = hasPermission(
        "report_submissions.review"
    );

    // Municipal reviewers cannot create, edit, delete, or resubmit.
    const canManage = canCreate && !canReview;

    const barangayOptions = [
        {
            value: "",
            name: "All Barangays",
        },
        ...barangays.map(barangay => ({
            value: String(barangay.id),
            name: barangay.barangay,
        })),
    ];

    function createSubmission() {
        setSelected(null);
        setModalMode("create");
        modal.show();
    }

    function editSubmission(row) {
        setSelected(row);
        setModalMode("edit");
        modal.show();
    }

    function resubmitReport(row) {
        setSelected(row);
        setModalMode("resubmit");
        modal.show();
    }

    async function deleteSubmission(row) {
        await dialog.confirm({
            title: "Delete Report Submission",

            message: `Delete "${row.title}"? This action will remove the submission from the active listing.`,

            confirmText: "Delete",
            confirmColor: "red",

            action: () => remove(row.id),

            loading: "Deleting report submission...",
            success: "Report submission deleted successfully.",

            error: error =>
                error.response?.data?.message ??
                "Unable to delete report submission.",

            onSuccess: refresh,
        });
    }

    const rows = submissions.map(submission => ({
        ...submission,

        report_type_name:
            submission.report_type ?? "—",

        barangay_name:
            submission.barangay?.barangay ?? "—",

        reporting_period_label:
            submission.reporting_period ?? "—",

        submitted_at_label:
            submission.created_at,
    }));

    const columns = [
        {
            key: "title",
            title: "Report Title",
            sortable: true,
        },
        {
            key: "report_type_name",
            title: "Report Type",
            sortable: false,
        },
        {
            key: "barangay_name",
            title: "Barangay",
            sortable: false,
        },
        {
            key: "reporting_period_label",
            title: "Reporting Period",
            sortable: false,
        },
        {
            key: "created_at_label",
            title: "Date Submitted",
            sortable: true,
            type: "date",
        },
        {
            key: "status",
            title: "Status",
            sortable: false,
            render: row => {
                const status = STATUS_CONFIG[row.status] ?? {
                    label: row.status ?? "Unknown",
                    variant: "secondary",
                };

                return (
                    <DataTableStatusBadge
                        label={status.label}
                        variant={status.variant}
                    />
                );
            },
        },
    ];

    const toolbarExtra = (
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">

            {isMunicipalRole && (
                <div className="w-full min-w-0 sm:w-56">
                    <DataTableFilterSelect
                        value={table.filters.barangay_id ?? ""}
                        options={barangayOptions}
                        placeholder="All Barangays"
                        height="38px"
                        onChange={value =>
                            table.updateFilters({
                                barangay_id: value,
                            })
                        }
                    />
                </div>
            )}

            <div className="w-full min-w-0 sm:w-56">
                <DataTableFilterSelect
                    value={table.filters.status ?? ""}
                    options={STATUS_OPTIONS}
                    placeholder="All Statuses"
                    height="38px"
                    onChange={value =>
                        table.updateFilters({
                            status: value,
                        })
                    }
                />
            </div>

        </div>
    );

    return (
        <PageContainer>
            <PageHeader />

            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                pagination={pagination}
                table={table}
                onRefresh={refresh}
                onCreate={canManage ? createSubmission : undefined}
                toolbarExtra={toolbarExtra}
                actions={{
                    edit: {
                        visible: row =>
                            canManage &&
                            row.status === "submitted",
                        onClick: editSubmission,
                    },

                    delete: {
                        visible: row =>
                            canManage &&
                            row.status === "submitted",
                        onClick: deleteSubmission,
                    },

                    view: {
                        icon: EyeIcon,
                        title: canReview
                            ? "View and Review Report"
                            : "View Report Details",
                        label: "Details",
                        color: "blue",
                        onClick: row =>
                            navigate(
                                `/report-submissions/${row.id}`
                            ),
                    },

                    resubmit: {
                        icon: ArrowPathIcon,
                        title: "Submit Corrected Report",
                        label: "Resubmit",
                        color: "orange",
                        visible: row =>
                            canManage &&
                            row.status === "returned",
                        onClick: resubmitReport,
                    },
                }}
            />

            <ReportSubmissionModal
                open={modal.open}
                mode={modalMode}
                submission={selected}
                onClose={modal.hide}
                onSuccess={refresh}
            />
        </PageContainer>
    );
}
