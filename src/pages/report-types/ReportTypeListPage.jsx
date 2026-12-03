import { useState } from "react";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";

import { DataTable } from "../../components/datatable";

import ReportTypeModal from "../../components/report-types/ReportTypeModal";

import useReportTypes from "../../hooks/useReportTypes";
import useModal from "../../hooks/useModal";
import { useDialog } from "../../components/dialog";

export default function ReportTypeListPage() {

    const modal = useModal();

    const dialog = useDialog();

    const {

        reportTypes,

        loading,

        pagination,

        table,

        refresh,

        remove,

    } = useReportTypes();

    const [selected, setSelected] = useState(null);

    function createReportType() {

        setSelected(null);

        modal.show();

    }

    function editReportType(row) {

        setSelected(row);

        modal.show();

    }

    async function removeReportType(row) {

        await dialog.confirm({

            title: "Delete ReportType",

            message: `Delete "${row.report_type}"?`,

            confirmText: "Delete",

            confirmColor: "red",

            action: () => remove(row.id),

            loading: "Deleting report type...",

            success: "Report Type deleted successfully.",

            error: (error) =>

                error.response?.data?.message ??

                "Unable to delete report type.",

            onSuccess: refresh,

        });

    }

    const columns = [
        {
            key: "report_type",
            title: "Report Type",
            sortable: true,
        },
        {
            key: "is_active",
            title: "Status",
            type: "status",
        },
    ];

    return (

        <PageContainer>

            <PageHeader />

            <DataTable

                columns={columns}

                rows={reportTypes}

                loading={loading}

                pagination={pagination}

                table={table}

                onRefresh={refresh}

                onCreate={createReportType}

                actions={{

                    edit: editReportType,

                    delete: (row) =>

                        removeReportType(row),

                }}

            />

            <ReportTypeModal

                open={modal.open}

                reportType={selected}

                onClose={modal.hide}

                onSuccess={refresh}

            />

        </PageContainer>

    );

}