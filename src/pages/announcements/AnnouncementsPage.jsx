import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    MegaphoneIcon,
    ArchiveBoxIcon,
    EyeIcon,
} from "@heroicons/react/24/outline";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";

import {
    DataTable,
    DataTableFilterSelect,
    DataTableStatusBadge,
} from "../../components/datatable";

import AnnouncementModal from "../../components/announcements/AnnouncementModal";

import useAuth from "../../hooks/useAuth";
import useAnnouncements from "../../hooks/useAnnouncements";
import useModal from "../../hooks/useModal";

import { useDialog } from "../../components/dialog";

export default function AnnouncementsPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const modal = useModal();
    const dialog = useDialog();

    const {
        announcements,
        loading,
        pagination,
        table,
        refresh,
        remove,
        publish,
        archive,
    } = useAnnouncements();

    const [selected, setSelected] = useState(null);

    const statusOptions = useMemo(
        () => [
            { value: "", name: "All Statuses" },
            { value: "draft", name: "Draft" },
            { value: "published", name: "Published" },
            { value: "archived", name: "Archived" },
        ],
        []
    );

    function createAnnouncement() {
        setSelected(null);
        modal.show();
    }

    function editAnnouncement(row) {
        // Published announcements must be archived before editing.
        if (row.status === "published") {
            return;
        }

        setSelected(row);
        modal.show();
    }

    async function publishAnnouncement(row) {
        await dialog.confirm({
            title: "Publish Announcement",
            message: `Publish "${row.title}"? Residents will be able to view this announcement.`,

            confirmText: "Publish",
            confirmColor: "blue",

            action: () => publish(row.id),

            loading: "Publishing announcement...",
            success: "Announcement published successfully.",

            error: error =>
                error.response?.data?.message ??
                "Unable to publish announcement.",

            onSuccess: refresh,
        });
    }

    async function archiveAnnouncement(row) {
        await dialog.confirm({
            title: "Archive Announcement",
            message: `Archive "${row.title}"? Residents will no longer see this announcement.`,

            confirmText: "Archive",
            confirmColor: "red",

            action: () => archive(row.id),

            loading: "Archiving announcement...",
            success: "Announcement archived successfully.",

            error: error =>
                error.response?.data?.message ??
                "Unable to archive announcement.",

            onSuccess: refresh,
        });
    }

    async function removeAnnouncement(row) {
        await dialog.confirm({
            title: "Delete Announcement",
            message: `Delete "${row.title}"?`,

            confirmText: "Delete",
            confirmColor: "red",

            action: () => remove(row.id),

            loading: "Deleting announcement...",
            success: "Announcement deleted successfully.",

            error: error =>
                error.response?.data?.message ??
                "Unable to delete announcement.",

            onSuccess: refresh,
        });
    }

    const rows = announcements.map(announcement => ({
        ...announcement,

        barangay_name:
            announcement.barangay?.name ??
            announcement.barangay?.barangay ??
            (announcement.barangay_id
                ? "—"
                : "All Barangays"),

        status_label: {
            draft: "Draft",
            published: "Published",
            archived: "Archived",
        }[announcement.status] ?? announcement.status,
    }));

    const columns = [
        {
            key: "title",
            title: "Title",
            sortable: true,
        },
        {
            key: "barangay_name",
            title: "Target Barangay",
            sortable: false,
        },
        {
            key: "status",
            title: "Status",
            sortable: false,
            render: (row) => {
                const statuses = {
                    draft: {
                        label: "Draft",
                        variant: "warning",
                    },
                    published: {
                        label: "Published",
                        variant: "success",
                    },
                    archived: {
                        label: "Archived",
                        variant: "secondary",
                    },
                };

                const status = statuses[row.status] ?? {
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
        {
            key: "published_at_label",
            title: "Published Date",
            sortable: true,
            type: "date",
        },
        {
            key: "created_at_label",
            title: "Date Created",
            sortable: true,
            type: "date",
        },
    ];

    const toolbarExtra = (
        <div className="w-full min-w-0 sm:w-56">
            <DataTableFilterSelect
                value={table.filters.status ?? ""}
                options={statusOptions}
                placeholder="All Statuses"
                height="38px"
                onChange={value =>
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
                rows={rows}
                loading={loading}
                pagination={pagination}
                table={table}
                onRefresh={refresh}
                onCreate={createAnnouncement}
                toolbarExtra={toolbarExtra}
                actions={{
                    edit: {
                        visible: row =>
                            row.created_by === user?.id &&
                            row.status !== "published",
                        onClick: editAnnouncement,
                    },

                    delete: {
                        visible: row => row.created_by === user?.id,
                        onClick: removeAnnouncement,
                    },

                    view: {
                        icon: EyeIcon,
                        title: "View Announcement Details",
                        label: "Details",
                        color: "blue",
                        onClick: row =>
                            navigate(`/announcements/${row.id}`),
                    },

                    publish: {
                        icon: MegaphoneIcon,
                        title: "Publish Announcement",
                        label: "Publish",
                        color: "green",
                        visible: row =>
                            row.created_by === user?.id &&
                            ["draft", "archived"].includes(row.status),
                        onClick: publishAnnouncement,
                    },

                    archive: {
                        icon: ArchiveBoxIcon,
                        title: "Archive Announcement",
                        label: "Archive",
                        color: "red",
                        visible: row =>
                            row.created_by === user?.id &&
                            row.status === "published",
                        onClick: archiveAnnouncement,
                    },
                }}
            />

            <AnnouncementModal
                open={modal.open}
                announcement={selected}
                onClose={modal.hide}
                onSuccess={refresh}
            />
        </PageContainer>
    );
}
