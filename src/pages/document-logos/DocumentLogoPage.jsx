import { useMemo, useState } from "react";

import {
    CheckCircleIcon,
    XCircleIcon,
} from "@heroicons/react/24/outline";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";

import {
    DataTable,
    DataTableFilterSelect,
    DataTableStatusBadge,
} from "../../components/datatable";

import DocumentLogoModal from "../../components/document-logos/DocumentLogoModal";
import DocumentLogoThumbnail from "../../components/document-logos/DocumentLogoThumbnail";

import useAuth from "../../hooks/useAuth";
import useDocumentLogos from "../../hooks/useDocumentLogos";
import useModal from "../../hooks/useModal";

import { useDialog } from "../../components/dialog";

export default function DocumentLogoPage() {
    const { user } = useAuth();

    const isSuperAdministrator = user?.roles?.some(
        role => role === "Super Administrator"
    );

    const isAdministrator = user?.roles?.some(
        role => role === "Administrator"
    );

    const canManageMunicipalLogo =
        isSuperAdministrator || isAdministrator;

    const modal = useModal();
    const dialog = useDialog();

    const {
        documentLogos,
        loading,
        pagination,
        table,
        refresh,
        remove,
        activate,
        deactivate,
    } = useDocumentLogos();

    const [selected, setSelected] = useState(null);

    const positionOptions = useMemo(
        () => [
            { value: "", name: "All Positions" },
            { value: "left", name: "Barangay Logo" },
            { value: "right", name: "Municipality Logo" },
        ],
        []
    );

    const activeOptions = useMemo(
        () => [
            { value: "", name: "All Statuses" },
            { value: "true", name: "Active" },
            { value: "false", name: "Inactive" },
        ],
        []
    );

    function createDocumentLogo() {
        setSelected(null);
        modal.show();
    }

    function editDocumentLogo(row) {
        setSelected(row);
        modal.show();
    }

    async function activateDocumentLogo(row) {
        await dialog.confirm({
            title: "Activate Document Logo",
            message: `Activate "${row.name}"? The currently active logo for this position and scope will be deactivated.`,

            confirmText: "Activate",
            confirmColor: "blue",

            action: () => activate(row.id),

            loading: "Activating document logo...",
            success: "Document logo activated successfully.",

            error: error =>
                error.response?.data?.message ??
                "Unable to activate document logo.",
        });
    }

    async function deactivateDocumentLogo(row) {
        await dialog.confirm({
            title: "Deactivate Document Logo",
            message: `Deactivate "${row.name}"? No logo will be selected for this position and scope until another one is activated.`,

            confirmText: "Deactivate",
            confirmColor: "red",

            action: () => deactivate(row.id),

            loading: "Deactivating document logo...",
            success: "Document logo deactivated successfully.",

            error: error =>
                error.response?.data?.message ??
                "Unable to deactivate document logo.",
        });
    }

    async function removeDocumentLogo(row) {
        await dialog.confirm({
            title: "Delete Document Logo",
            message: `Delete "${row.name}"? This will also permanently delete its uploaded image.`,

            confirmText: "Delete",
            confirmColor: "red",

            action: () => remove(row.id),

            loading: "Deleting document logo...",
            success: "Document logo deleted successfully.",

            error: error =>
                error.response?.data?.message ??
                "Unable to delete document logo.",
        });
    }

    const rows = documentLogos.map(logo => ({
        ...logo,

        position_label:
            logo.position === "left"
                ? "Barangay"
                : "Municipality",

        barangay_name:
            logo.barangay?.barangay ??
            logo.barangay?.name ??
            (logo.position === "right"
                ? "Municipality-wide"
                : "—"),
    }));

    const columns = [
        {
            key: "name",
            title: "Logo Name",
            sortable: true,
        },
        {
            key: "position_label",
            title: "Position",
            sortable: false,
        },
        {
            key: "barangay_name",
            title: "Scope",
            sortable: false,
        },
        {
            key: "preview",
            title: "Preview",
            sortable: false,
            render: row => (
                <DocumentLogoThumbnail
                    id={row.id}
                    name={row.name}
                />
            ),
        },
        {
            key: "is_active",
            title: "Status",
            sortable: false,
            render: row => (
                <DataTableStatusBadge
                    label={row.is_active ? "Active" : "Inactive"}
                    variant={row.is_active ? "success" : "secondary"}
                />
            ),
        },
        {
            key: "created_at_label",
            title: "Date Uploaded",
            sortable: true,
            type: "date",
        },
    ];

    const toolbarExtra = (
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {canManageMunicipalLogo && (
                <div className="w-full min-w-0 sm:w-48">
                    <DataTableFilterSelect
                        value={table.filters.position ?? ""}
                        options={positionOptions}
                        placeholder="All Positions"
                        height="38px"
                        onChange={value =>
                            table.updateFilters({
                                position: value,
                            })
                        }
                    />
                </div>
            )}

            <div className="w-full min-w-0 sm:w-40">
                <DataTableFilterSelect
                    value={table.filters.is_active ?? ""}
                    options={activeOptions}
                    placeholder="All Statuses"
                    height="38px"
                    onChange={value =>
                        table.updateFilters({
                            is_active: value,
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
                onCreate={createDocumentLogo}
                toolbarExtra={toolbarExtra}
                actions={{
                    edit: {
                        visible: row =>
                            !canManageMunicipalLogo ||
                            row.position === "right",
                        onClick: editDocumentLogo,
                    },

                    set_active: {
                        icon: CheckCircleIcon,
                        title: "Activate Document Logo",
                        label: "Activate",
                        color: "green",
                        visible: row =>
                            !row.is_active &&
                            (
                                !canManageMunicipalLogo ||
                                row.position === "right"
                            ),
                        onClick: activateDocumentLogo,
                    },

                    unset_active: {
                        icon: XCircleIcon,
                        title: "Deactivate Document Logo",
                        label: "Deactivate",
                        color: "red",
                        visible: row =>
                            row.is_active &&
                            (
                                !canManageMunicipalLogo ||
                                row.position === "right"
                            ),
                        onClick: deactivateDocumentLogo,
                    },

                    delete: {
                        visible: row =>
                            !canManageMunicipalLogo ||
                            row.position === "right",
                        onClick: removeDocumentLogo,
                    },
                }}
            />

            <DocumentLogoModal
                open={modal.open}
                documentLogo={selected}
                onClose={modal.hide}
                onSuccess={refresh}
            />
        </PageContainer>
    );
}
