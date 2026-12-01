import FormModal from "../modal/FormModal";

import AnnouncementForm from "./AnnouncementForm";

import useAnnouncementForm from "../../hooks/useAnnouncementForm";

export default function AnnouncementModal({
    open,
    announcement,
    onClose,
    onSuccess,
}) {
    const {
        form,
        barangays,
        barangaysLoading,
        canSelectBarangay,
        handleSubmit,
    } = useAnnouncementForm({
        announcement,
        open,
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
                announcement
                    ? "Edit Announcement"
                    : "Create Announcement"
            }
            subtitle={
                announcement
                    ? "Update the announcement information and attachments."
                    : "Create a new barangay announcement."
            }
            submitLabel={
                announcement
                    ? "Update Announcement"
                    : "Create Announcement"
            }
            onSubmit={handleSubmit}
            size="lg"
        >
            <AnnouncementForm
                announcement={announcement}
                barangays={barangays}
                barangaysLoading={barangaysLoading}
                canSelectBarangay={canSelectBarangay}
            />
        </FormModal>
    );
}