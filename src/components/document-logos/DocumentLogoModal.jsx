import { useEffect, useState } from "react";

import FormModal from "../modal/FormModal";
import DocumentLogoForm from "./DocumentLogoForm";

import useDocumentLogoForm from "../../hooks/useDocumentLogoForm";
import documentLogoService from "../../services/documentLogoService";

export default function DocumentLogoModal({
    open,
    documentLogo,
    onClose,
    onSuccess,
}) {
    const {
        form,
        barangays,
        barangaysLoading,
        isSuperAdministrator,
        isAdministrator,
        handleSubmit,
    } = useDocumentLogoForm({
        documentLogo,
        open,
        onClose,
        onSuccess,
    });

    const [existingImageUrl, setExistingImageUrl] = useState(null);

    useEffect(() => {
        if (!open || !documentLogo) {
            setExistingImageUrl(null);
            return;
        }

        let objectUrl = null;
        let cancelled = false;

        async function loadImage() {
            try {
                const response = await documentLogoService.image(
                    documentLogo.id
                );

                if (cancelled) return;

                objectUrl = URL.createObjectURL(response.data);
                setExistingImageUrl(objectUrl);
            } catch (error) {
                console.error(
                    "Unable to load document logo image:",
                    error
                );
            }
        }

        loadImage();

        return () => {
            cancelled = true;

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [open, documentLogo]);

    return (
        <FormModal
            open={open}
            onClose={onClose}
            form={form}
            processing={form.processing}
            title={
                documentLogo
                    ? "Edit Document Logo"
                    : "Upload Document Logo"
            }
            subtitle={
                documentLogo
                    ? "Update the logo name or replace its image."
                    : "Upload a logo for use on generated barangay documents."
            }
            submitLabel={
                documentLogo
                    ? "Update Logo"
                    : "Upload Logo"
            }
            onSubmit={handleSubmit}
            size="lg"
        >
            <DocumentLogoForm
                documentLogo={documentLogo}
                existingImageUrl={existingImageUrl}
                barangays={barangays}
                barangaysLoading={barangaysLoading}
                isSuperAdministrator={isSuperAdministrator}
                isAdministrator={isAdministrator}
            />
        </FormModal>
    );
}
