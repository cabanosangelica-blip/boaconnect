import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeftIcon,
    DocumentArrowDownIcon,
    PhotoIcon,
} from "@heroicons/react/24/outline";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";
import LoadingSpinner from "../../components/common/LoadingSpinner";

import { DefaultButton } from "../../components/button";

import DataTableStatusBadge from "../../components/datatable/DataTableStatusBadge";

import announcementService from "../../services/announcementService";

import AnnouncementImage from "../../components/announcements/AnnouncementImage";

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

function AnnouncementStatus({ status }) {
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

export default function AnnouncementDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [announcement, setAnnouncement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const refresh = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await announcementService.show(id);

            setAnnouncement(response.data.data);
        } catch (err) {
            console.error("Unable to load announcement:", err);

            setError(
                err.response?.data?.message ??
                "Unable to load announcement."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    async function handleViewAttachment() {
        // Open synchronously to avoid browser popup blockers.
        const attachmentWindow = window.open("about:blank", "_blank");

        try {
            const response = await announcementService.attachment(id);

            const blob = new Blob([response.data], {
                type: "application/pdf",
            });

            const objectUrl = URL.createObjectURL(blob);

            if (attachmentWindow) {
                attachmentWindow.location.href = objectUrl;
            } else {
                // Fallback if the browser blocks the new tab.
                const link = document.createElement("a");
                link.href = objectUrl;
                link.download =
                    announcement?.attachment_filename ?? "announcement.pdf";
                document.body.appendChild(link);
                link.click();
                link.remove();
            }

            // Allow the PDF viewer time to load the document.
            window.setTimeout(() => {
                URL.revokeObjectURL(objectUrl);
            }, 60000);
        } catch (error) {
            attachmentWindow?.close();

            console.error(
                "Unable to load announcement attachment:",
                error
            );
        }
    }

    useEffect(() => {
        refresh();
    }, [refresh]);

    return (
        <PageContainer>
            <PageHeader />

            <div className="mb-4">
                <DefaultButton
                    onClick={() => navigate("/announcements")}
                    icon={ArrowLeftIcon}
                    size="xs"
                >
                    Back to Announcements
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

            {loading && !announcement && (
                <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500">
                    <LoadingSpinner text="Loading announcement..."/>
                </div>
            )}

            {announcement && (
                <div className="space-y-5">

                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className="text-xl font-semibold text-slate-800">
                                {announcement.title}
                            </h2>

                            <AnnouncementStatus
                                status={announcement.status}
                            />
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                            Announcement details
                        </p>
                    </div>

                    <InformationSection title="Announcement Information">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                            <InformationItem
                                label="Target Barangay"
                                value={
                                    announcement.barangay?.name ??
                                    announcement.barangay?.barangay ??
                                    (announcement.barangay_id
                                        ? "—"
                                        : "All Barangays")
                                }
                            />

                            <InformationItem
                                label="Status"
                                value={announcement.status}
                            />

                            <InformationItem
                                label="Published Date"
                                value={formatDate(announcement.published_at)}
                            />

                            <InformationItem
                                label="Date Created"
                                value={formatDate(announcement.created_at)}
                            />

                            <InformationItem
                                label="Created By"
                                value={
                                    announcement.creator?.display_name ??
                                    announcement.creator?.name
                                }
                            />

                            <InformationItem
                                label="Published By"
                                value={
                                    announcement.publisher?.display_name ??
                                    announcement.publisher?.name
                                }
                            />

                        </div>
                    </InformationSection>

                    <InformationSection title="Announcement Content">
                        <div className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                            {announcement.content}
                        </div>
                    </InformationSection>

                    {announcement.has_image && (
                        <InformationSection title="Announcement Image">
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <PhotoIcon className="h-5 w-5" />
                                    {announcement.image_filename ?? "Announcement image"}
                                </div>

                                <AnnouncementImage
                                    id={announcement.id}
                                    title={announcement.title}
                                />
                            </div>
                        </InformationSection>
                    )}

                    {announcement.has_attachment && (
                        <InformationSection title="PDF Attachment">
                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <DocumentArrowDownIcon className="h-8 w-8 shrink-0 text-red-600" />

                                    <div className="min-w-0">
                                        <p className="break-words text-sm font-medium text-slate-800">
                                            {announcement.attachment_filename ?? "PDF Attachment"}
                                        </p>

                                        <p className="text-xs text-slate-500">
                                            PDF document
                                        </p>
                                    </div>
                                </div>

                                {announcement.attachment_url && (
                                    <button
                                        type="button"
                                        onClick={handleViewAttachment}
                                        className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                    >
                                        View Attachment
                                    </button>
                                )}
                            </div>
                        </InformationSection>
                    )}

                </div>
            )}
        </PageContainer>
    );
}
