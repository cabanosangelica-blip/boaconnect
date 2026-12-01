import { useEffect, useState } from "react";

import DetailsModal from "../modal/DetailsModal";

import SectionCard from "../common/SectionCard";
import DescriptionGrid from "../common/DescriptionGrid";
import DescriptionItem from "../common/DescriptionItem";

import { useDialog } from "../dialog";

import residentService from "../../services/residentService";

export default function ResidentContactUpdateReviewModal({
    open,
    request,
    onClose,
    onSuccess,
}) {
    const dialog = useDialog();

    const [rejectionReason, setRejectionReason] = useState("");
    const [showRejection, setShowRejection] = useState(false);

    useEffect(() => {
        if (open) {
            setRejectionReason("");
            setShowRejection(false);
        }
    }, [open, request?.id]);

    if (!request) {
        return null;
    }

    async function approve() {
        await dialog.confirm({
            title: "Approve Contact Correction",
            message: `Are you sure you want to approve the requested ${request.contact_type === "email" ? "email address" : "mobile number"} for ${request.resident?.full_name}?`,
            confirmText: "Approve",
            confirmColor: "green",
            action: () =>
                residentService.approveContactUpdateRequest(request.id),
            loading: "Approving contact correction...",
            success: "Contact correction approved successfully.",
            error: (error) =>
                error.response?.data?.message ||
                "Unable to approve the contact-correction request.",
            onSuccess: async () => {
                await onSuccess?.();
                onClose();
            },
        });
    }

    async function reject() {
        if (!rejectionReason.trim()) {
            dialog.error({
                title: "Rejection Reason Required",
                message: "Please provide a reason for rejecting this contact-correction request.",
            });
            return;
        }

        await dialog.confirm({
            title: "Reject Contact Correction",
            message: "Are you sure you want to reject this contact-correction request?",
            confirmText: "Reject Request",
            confirmColor: "red",
            action: () =>
                residentService.rejectContactUpdateRequest(
                    request.id,
                    {
                        rejection_reason: rejectionReason.trim(),
                    }
                ),
            loading: "Rejecting contact correction...",
            success: "Contact correction request rejected successfully.",
            error: (error) =>
                error.response?.data?.errors?.rejection_reason?.[0] ||
                error.response?.data?.message ||
                "Unable to reject the contact-correction request.",
            onSuccess: async () => {
                await onSuccess?.();
                onClose();
            },
        });
    }

    return (
        <DetailsModal
            open={open}
            onClose={onClose}
            title="Contact Correction Request"
            subtitle="Review the resident's requested contact information change."
            size="lg"
        >
            <div className="space-y-6">

                <SectionCard title="Resident Information">
                    <DescriptionGrid>
                        <DescriptionItem
                            label="Resident Name"
                            value={request.resident?.full_name}
                        />

                        <DescriptionItem
                            label="Household Number"
                            value={request.resident?.household_no || "-"}
                        />
                    </DescriptionGrid>
                </SectionCard>

                <SectionCard title="Contact Information">
                    <DescriptionGrid>
                        <DescriptionItem
                            label="Contact Type"
                            value={
                                request.contact_type === "email"
                                    ? "Email Address"
                                    : "Mobile Number"
                            }
                        />

                        <DescriptionItem
                            label="Current Contact"
                            value={request.current_contact || "-"}
                        />

                        <DescriptionItem
                            label="Requested Contact"
                            value={request.requested_contact}
                        />

                        <DescriptionItem
                            label="Submitted"
                            value={
                                request.created_at
                                    ? new Date(
                                        request.created_at
                                    ).toLocaleString()
                                    : "-"
                            }
                        />

                        <DescriptionItem
                            label="Status"
                            value={request.status}
                        />
                    </DescriptionGrid>
                </SectionCard>
                {request.status === "pending" && (
                    <>
                    {showRejection && (
                        <SectionCard title="Rejection Details">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Reason for Rejection
                            </label>

                            <textarea
                                value={rejectionReason}
                                onChange={(event) =>
                                    setRejectionReason(event.target.value)
                                }
                                rows={4}
                                maxLength={1000}
                                placeholder="Explain why this contact-correction request is being rejected."
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />

                            <p className="mt-1 text-xs text-gray-500">
                                Maximum 1,000 characters.
                            </p>
                        </SectionCard>
                    )}

                    <div className="flex flex-wrap justify-end gap-2">

                        {!showRejection ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setShowRejection(true)}
                                    className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                                >
                                    Reject Request
                                </button>

                                <button
                                    type="button"
                                    onClick={approve}
                                    className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
                                >
                                    Approve Request
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowRejection(false);
                                        setRejectionReason("");
                                    }}
                                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Back
                                </button>

                                <button
                                    type="button"
                                    onClick={reject}
                                    className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                                >
                                    Confirm Rejection
                                </button>
                            </>
                        )}

                    </div>
                </>
                )}
            </div>
        </DetailsModal>
    );
}
