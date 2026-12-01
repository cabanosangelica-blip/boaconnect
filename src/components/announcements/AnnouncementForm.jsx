import {
    SelectField,
    TextField,
} from "../forms";

import FormGrid from "../forms/FormGrid";
import FormSection from "../forms/FormSection";

import useFormContext from "../../hooks/useFormContext";

export default function AnnouncementForm({
    barangays = [],
    barangaysLoading = false,
    canSelectBarangay = false,
    announcement = null,
}) {
    const {
        values,
        errors,
        setValue,
    } = useFormContext();

    function handleFileChange(event, field) {
        const file = event.target.files?.[0] ?? null;

        setValue(field, file);

        if (field === "image" && file) {
            setValue("remove_image", false);
        }

        if (field === "attachment" && file) {
            setValue("remove_attachment", false);
        }
    }

    return (
        <div className="space-y-5">

            <FormSection
                title="Announcement Information"
                description="Provide the announcement title and message."
            >
                <FormGrid columns={1}>

                    <TextField
                        name="title"
                        label="Title"
                        required
                    />

                    {canSelectBarangay && (
                        <SelectField
                            name="barangay_id"
                            label="Target Barangay"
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
                            placeholder="All Barangays"
                            disabled={barangaysLoading}
                        />
                    )}

                    {!canSelectBarangay && (
                        <p className="text-xs text-slate-500">
                            This announcement will be assigned to
                            your barangay.
                        </p>
                    )}

                    <div>
                        <label
                            htmlFor="announcement-content"
                            className="mb-1 block text-sm font-medium text-slate-700"
                        >
                            Content <span className="text-red-500">*</span>
                        </label>

                        <textarea
                            id="announcement-content"
                            value={values.content ?? ""}
                            onChange={event =>
                                setValue("content", event.target.value)
                            }
                            rows={7}
                            required
                            placeholder="Write the announcement details..."
                            className="
                                block w-full rounded-lg border
                                border-slate-300 px-3 py-2
                                text-sm text-slate-700
                                outline-none focus:border-blue-500
                                focus:ring-2 focus:ring-blue-100
                            "
                        />

                        {errors.content && (
                            <p className="mt-1 text-xs text-red-600">
                                {Array.isArray(errors.content)
                                    ? errors.content[0]
                                    : errors.content}
                            </p>
                        )}
                    </div>

                </FormGrid>
            </FormSection>

            <FormSection
                title="Image"
                description="Optionally attach one announcement image. Maximum file size: 5 MB."
            >
                <div className="space-y-3">

                    {announcement?.has_image && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <p className="text-sm font-medium text-slate-700">
                                Existing image
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                {announcement.image_filename ?? "Attached image"}
                            </p>

                            <label className="mt-3 flex items-center gap-2 text-sm text-red-600">
                                <input
                                    type="checkbox"
                                    checked={!!values.remove_image}
                                    onChange={event =>
                                        setValue(
                                            "remove_image",
                                            event.target.checked
                                        )
                                    }
                                />
                                Remove existing image
                            </label>
                        </div>
                    )}

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={event =>
                            handleFileChange(event, "image")
                        }
                        className="
                            block w-full text-sm text-slate-600
                            file:mr-4 file:rounded-lg file:border-0
                            file:bg-blue-50 file:px-4 file:py-2
                            file:text-sm file:font-medium
                            file:text-blue-700 hover:file:bg-blue-100
                        "
                    />

                    {values.image && (
                        <p className="text-xs text-slate-500">
                            Selected: {values.image.name}
                        </p>
                    )}

                    {errors.image && (
                        <p className="text-xs text-red-600">
                            {Array.isArray(errors.image)
                                ? errors.image[0]
                                : errors.image}
                        </p>
                    )}

                </div>
            </FormSection>

            <FormSection
                title="PDF Attachment"
                description="Optionally attach one PDF document. Maximum file size: 10 MB."
            >
                <div className="space-y-3">

                    {announcement?.has_attachment && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <p className="text-sm font-medium text-slate-700">
                                Existing attachment
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                {announcement.attachment_filename ?? "Attached PDF"}
                            </p>

                            <label className="mt-3 flex items-center gap-2 text-sm text-red-600">
                                <input
                                    type="checkbox"
                                    checked={!!values.remove_attachment}
                                    onChange={event =>
                                        setValue(
                                            "remove_attachment",
                                            event.target.checked
                                        )
                                    }
                                />
                                Remove existing attachment
                            </label>
                        </div>
                    )}

                    <input
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={event =>
                            handleFileChange(event, "attachment")
                        }
                        className="
                            block w-full text-sm text-slate-600
                            file:mr-4 file:rounded-lg file:border-0
                            file:bg-blue-50 file:px-4 file:py-2
                            file:text-sm file:font-medium
                            file:text-blue-700 hover:file:bg-blue-100
                        "
                    />

                    {values.attachment && (
                        <p className="text-xs text-slate-500">
                            Selected: {values.attachment.name}
                        </p>
                    )}

                    {errors.attachment && (
                        <p className="text-xs text-red-600">
                            {Array.isArray(errors.attachment)
                                ? errors.attachment[0]
                                : errors.attachment}
                        </p>
                    )}

                </div>
            </FormSection>

        </div>
    );
}