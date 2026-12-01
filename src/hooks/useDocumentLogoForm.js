import { useEffect } from "react";

import useForm from "./useForm";
import useDocumentLogos from "./useDocumentLogos";
import useOptions from "./useOptions";
import useAuth from "./useAuth";

import { notify } from "../notifications";

const initialValues = {
    id: null,
    name: "",
    position: "",
    barangay_id: "",
    file: null,
};

export default function useDocumentLogoForm({
    documentLogo,
    open,
    onClose,
    onSuccess,
}) {
    const { store, update } = useDocumentLogos();

    const {
        barangays,
        loadingByKey,
    } = useOptions({
        only: ["barangays"],
    });

    const { user } = useAuth();

    const isSuperAdministrator = user?.roles?.some(
        role => role === "Super Administrator"
    );

    const isAdministrator = user?.roles?.some(
        role => role === "Administrator"
    );

    const canSelectScope = isSuperAdministrator;

    const form = useForm({
        defaultValues: initialValues,
    });

    useEffect(() => {
        if (!open) return;

        form.initialize(
            documentLogo
                ? {
                    ...initialValues,
                    ...documentLogo,
                    position: documentLogo.position ?? "",
                    barangay_id: documentLogo.barangay_id
                        ? String(documentLogo.barangay_id)
                        : "",
                    file: null,
                }
                : {
                    ...initialValues,
                    position: isSuperAdministrator
                        ? "left"
                        : isAdministrator
                            ? "right"
                            : "left",
                }
        );
    }, [
        open,
        documentLogo,
        isSuperAdministrator,
        isAdministrator,
    ]);

    function buildFormData(values) {
        const data = new FormData();

        data.append("name", values.name);

        if (canSelectScope) {
            data.append("position", values.position);

            if (values.position === "left") {
                data.append("barangay_id", values.barangay_id);
            }
        }

        if (values.file instanceof File) {
            data.append("file", values.file);
        }

        return data;
    }

    async function handleSubmit(event) {
        event?.preventDefault();

        await notify.promise(
            form.submit(async values => {
                const data = buildFormData(values);

                if (documentLogo) {
                    return update({
                        id: documentLogo.id,
                        data,
                    });
                }

                return store(data);
            }),
            {
                loading: documentLogo
                    ? "Updating document logo..."
                    : "Uploading document logo...",

                success: documentLogo
                    ? "Document logo updated successfully."
                    : "Document logo uploaded successfully.",

                error: error =>
                    error.response?.data?.message ??
                    "Unable to save document logo.",
            }
        );

        onSuccess?.();
        onClose?.();
    }

    return {
        form,
        barangays,
        barangaysLoading: loadingByKey.barangays,

        isSuperAdministrator,
        isAdministrator,
        canSelectScope,

        handleSubmit,
    };
}
