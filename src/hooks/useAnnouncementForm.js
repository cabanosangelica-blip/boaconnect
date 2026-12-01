import { useEffect } from "react";

import useForm from "./useForm";
import useAnnouncements from "./useAnnouncements";
import useOptions from "./useOptions";
import useAuth from "./useAuth";

import { notify } from "../notifications";

const initialValues = {
    id: null,
    title: "",
    content: "",
    barangay_id: "",
    image: null,
    attachment: null,
    remove_image: false,
    remove_attachment: false,
};

export default function useAnnouncementForm({
    announcement,
    open,
    onClose,
    onSuccess,
}) {
    const { store, update } = useAnnouncements();

    const {
        barangays,
        loadingByKey,
    } = useOptions({
        only: ["barangays"],
    });

    const { user } = useAuth();

    const canSelectBarangay = user?.roles?.some(
        role =>
            ["Super Administrator", "Administrator"].includes(role)
    );

    const form = useForm({
        defaultValues: initialValues,
    });

    useEffect(() => {
        if (!open) return;

        form.initialize(
            announcement
                ? {
                    ...initialValues,
                    ...announcement,
                    barangay_id: announcement.barangay_id
                        ? String(announcement.barangay_id)
                        : "",
                    image: null,
                    attachment: null,
                }
                : initialValues
        );
    }, [open, announcement]);

    function buildFormData(values) {
        const data = new FormData();

        data.append("title", values.title);
        data.append("content", values.content);

        if (canSelectBarangay) {
            data.append(
                "barangay_id",
                values.barangay_id || ""
            );
        }

        if (values.image instanceof File) {
            data.append("image", values.image);
        }

        if (values.attachment instanceof File) {
            data.append("attachment", values.attachment);
        }

        if (announcement) {
            data.append(
                "remove_image",
                values.remove_image ? "1" : "0"
            );

            data.append(
                "remove_attachment",
                values.remove_attachment ? "1" : "0"
            );
        }

        return data;
    }

    async function handleSubmit(event) {
        event?.preventDefault();

        await notify.promise(
            form.submit(async values => {
                const data = buildFormData(values);

                if (announcement) {
                    return update({
                        id: announcement.id,
                        data,
                    });
                }

                return store(data);
            }),
            {
                loading: announcement
                    ? "Updating announcement..."
                    : "Creating announcement...",

                success: announcement
                    ? "Announcement updated successfully."
                    : "Announcement created successfully.",

                error: error =>
                    error.response?.data?.message ??
                    "Unable to save announcement.",
            }
        );

        onSuccess?.();
        onClose?.();
    }

    return {
        form,
        barangays,
        barangaysLoading: loadingByKey.barangays,
        canSelectBarangay,
        handleSubmit,
    };
}