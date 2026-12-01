import { useState } from "react";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";

import { DataTable, DataTableFilterSelect } from "../../components/datatable";

import DetailsModal from "../../components/modal/DetailsModal";

import ResidentContactUpdateReviewModal from "../../components/residents/ResidentContactUpdateReviewModal";

import useResidentContactUpdateRequests from "../../hooks/useResidentContactUpdateRequests";
import useModal from "../../hooks/useModal";

export default function ResidentContactUpdateRequestListPage() {

    const modal = useModal();

    const [selectedRequest, setSelectedRequest] = useState(null);

    const {
        requests,
        loading,
        pagination,
        table,
        refresh,
    } = useResidentContactUpdateRequests();

    const STATUS_OPTIONS = [
        {
            value: "pending",
            label: "Pending",
        },
        {
            value: "approved",
            label: "Approved",
        },
        {
            value: "rejected",
            label: "Rejected",
        },
    ];

    const columns = [

        {
            key: "resident.full_name",
            title: "RESIDENT",
            render: (row) => row.resident?.full_name || "-",
        },

        {
            key: "contact_type",
            title: "CONTACT TYPE",
            render: (row) =>
                row.contact_type === "email"
                    ? "Email Address"
                    : "Mobile Number",
        },

        {
            key: "current_contact",
            title: "CURRENT CONTACT",
            render: (row) => row.current_contact || "-",
        },

        {
            key: "requested_contact",
            title: "REQUESTED CONTACT",
        },

        {
            key: "created_at",
            title: "DATE SUBMITTED",
            render: (row) =>
                row.created_at
                    ? new Date(row.created_at).toLocaleDateString()
                    : "-",
        },

    ];

    function reviewRequest(row) {

        setSelectedRequest(row);

        modal.show();

    }

    const toolbarExtra = (
        <div className="w-full min-w-0 sm:w-64">
            <DataTableFilterSelect
                value={table.filters.status ?? ""}
                options={STATUS_OPTIONS}
                placeholder="All Statuses"
                height="38px"
                onChange={(value) =>
                    table.updateFilters({
                        status: value,
                    })
                }
            />
        </div>
    );

    return (

        <PageContainer>

            <PageHeader />

            <DataTable

                columns={columns}

                rows={requests}

                loading={loading}

                pagination={pagination}

                table={table}

                onRefresh={refresh}

                toolbarExtra={toolbarExtra}

                actions={{

                    view: {
                        label: "Review Request",
                        onClick: reviewRequest,
                    },

                }}

            />

            <ResidentContactUpdateReviewModal

                open={modal.open}

                request={selectedRequest}

                onClose={() => {
                    modal.hide();
                    setSelectedRequest(null);
                }}

                onSuccess={refresh}

            />

        </PageContainer>

    );
}
