import { useEffect, useState } from "react";

import {
    SelectField,
    TextField,
} from "../forms";

import FormGrid from "../forms/FormGrid";
import FormSection from "../forms/FormSection";

import useFormContext from "../../hooks/useFormContext";

export default function DocumentLogoForm({
    documentLogo = null,
    existingImageUrl = null,
    barangays = [],
    barangaysLoading = false,
    isSuperAdministrator = false,
    isAdministrator = false,
}) {
    const {
        values,
        errors,
        setValue,
    } = useFormContext();

    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        if (!(values.file instanceof File)) {
            setPreviewUrl(null);
            return;
        }

        const objectUrl = URL.createObjectURL(values.file);

        setPreviewUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [values.file]);

    function handleFileChange(event) {
        const file = event.target.files?.[0] ?? null;

        setValue("file", file);
    }

    const positionOptions = [
        {
            value: "left",
            label: "Left Logo (Barangay)",
        },
        {
            value: "right",
            label: "Right Logo (Municipality)",
        },
    ];

    return (
        <div className="space-y-5">

            <FormSection
                title="Document Logo Information"
                description="Provide the logo name and its image."
            >
                <FormGrid columns={1}>

                    <TextField
                        name="name"
                        label="Logo Name"
                        required
                        placeholder="e.g. Barangay Official Seal"
                    />

                    {isSuperAdministrator && (
                        <>
                            <SelectField
                                name="position"
                                label="Logo Position"
                                value={values.position}
                                error={errors.position}
                                onChange={event => {
                                    setValue(
                                        "position",
                                        event.target.value
                                    );

                                    if (event.target.value === "right") {
                                        setValue("barangay_id", "");
                                    }
                                }}
                                options={positionOptions}
                                optionValue="value"
                                optionLabel="label"
                                required
                            />

                            {values.position === "left" && (
                                <SelectField
                                    name="barangay_id"
                                    label="Barangay"
                                    value={values.barangay_id}
                                    error={errors.barangay_id}
                                    onChange={event =>
                                        setValue(
                                            "barangay_id",
                                            event.target.value
                                        )
                                    }
                                    options={barangays}
                                    optionValue="id"
                                    optionLabel="name"
                                    placeholder="Select barangay"
                                    disabled={barangaysLoading}
                                    required
                                />
                            )}
                        </>
                    )}

                    {isAdministrator && (
                        <p className="text-sm text-slate-500">
                            This logo will be used as the municipality-wide
                            right logo on barangay documents.
                        </p>
                    )}

                    {!isSuperAdministrator && !isAdministrator && (
                        <p className="text-sm text-slate-500">
                            This logo will be assigned to your barangay
                            as the left logo on documents.
                        </p>
                    )}

                </FormGrid>
            </FormSection>

            <FormSection
                title="Logo Image"
                description="Upload a JPG, JPEG, PNG, or WEBP image. Maximum file size: 5 MB."
            >
                <div className="space-y-4">

                    {documentLogo && !values.file && existingImageUrl && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                            <p className="mb-3 text-sm font-medium text-slate-700">
                                Current logo
                            </p>

                            <div className="flex items-center justify-center rounded-lg bg-white p-4">
                                <img
                                    src={existingImageUrl}
                                    alt={documentLogo.name}
                                    className="h-32 max-w-full object-contain"
                                />
                            </div>

                            <p className="mt-2 text-xs text-slate-500">
                                {documentLogo.file_name}
                            </p>
                        </div>
                    )}

                    {previewUrl && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                            <p className="mb-3 text-sm font-medium text-slate-700">
                                Selected image preview
                            </p>

                            <div className="flex items-center justify-center rounded-lg bg-white p-4">
                                <img
                                    src={previewUrl}
                                    alt="Selected logo preview"
                                    className="h-32 max-w-full object-contain"
                                />
                            </div>
                        </div>
                    )}

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="
                            block w-full text-sm text-slate-600
                            file:mr-4 file:rounded-lg file:border-0
                            file:bg-blue-50 file:px-4 file:py-2
                            file:text-sm file:font-medium
                            file:text-blue-700
                            hover:file:bg-blue-100
                        "
                    />

                    {values.file && (
                        <p className="text-xs text-slate-500">
                            Selected: {values.file.name}
                        </p>
                    )}

                    {errors.file && (
                        <p className="text-xs text-red-600">
                            {Array.isArray(errors.file)
                                ? errors.file[0]
                                : errors.file}
                        </p>
                    )}

                    {!documentLogo && !values.file && (
                        <p className="text-xs text-slate-500">
                            Please select a logo image.
                        </p>
                    )}

                </div>
            </FormSection>

        </div>
    );
}
