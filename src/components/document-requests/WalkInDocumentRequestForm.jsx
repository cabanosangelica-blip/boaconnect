import { useState } from "react";

import {
    CheckIcon,
    XMarkIcon,
} from "@heroicons/react/24/outline";

import {
    TextField,
    SelectField,
    TextAreaField,
} from "../../components/forms";

import FormGrid from "../forms/FormGrid";
import FormSection from "../forms/FormSection";
import FormActions from "../forms/FormActions";

import useFormContext from "../../hooks/useFormContext";

import {
    DefaultButton,
    PrimaryButton,
} from "../button";


function getOptionValue(option) {
    return typeof option === "object"
        ? option.value ?? option.id ?? option.name
        : option;
}

function getOptionLabel(option) {
    return typeof option === "object"
        ? option.label ?? option.name ?? String(getOptionValue(option))
        : String(option);
}


export default function WalkInDocumentRequestForm({

    residents = [],

    documentTypes = [],

    loading = false,

    loadingResidents = false,

    loadingDocumentTypes = false,

    onSubmit,

    onCancel,

}) {

    const form = useFormContext();

    const [attachments, setAttachments] = useState({});

    const [attachmentErrors, setAttachmentErrors] = useState({});

    const selectedResident = residents.find(
        resident =>
            String(resident.id ?? resident.value) ===
            String(form.getValue("resident_id"))
    );

    const selectedDocumentType = documentTypes.find(
        documentType =>
            String(documentType.id) ===
            String(form.getValue("document_type_id"))
    );

    const fields = (
        selectedDocumentType?.fields ?? []
    )
        .filter(field => field.is_active)
        .sort((a, b) => a.sort_order - b.sort_order);

    const requirements = (
        selectedDocumentType?.requirements ?? []
    )
        .filter(requirement => requirement.is_active)
        .sort((a, b) => a.sort_order - b.sort_order);


    function handleResidentChange(value) {

        form.setValue("resident_id", value);

        // Clear document-specific values when resident changes.
        form.setValue("document_type_id", null);
        form.setValue("fields", {});

        setAttachments({});
        setAttachmentErrors({});

    }


    function handleDocumentTypeChange(value) {

        form.setValue("document_type_id", value);
        form.setValue("fields", {});

        setAttachments({});
        setAttachmentErrors({});

    }


    function handleAttachmentChange(requirement, file) {

        const id = requirement.id;

        if (!file) {

            setAttachments(prev => {
                const updated = { ...prev };
                delete updated[id];
                return updated;
            });

            setAttachmentErrors(prev => ({
                ...prev,
                [id]: null,
            }));

            return;
        }

        const maxSize = Number(
            requirement.max_file_size ?? 0
        );

        if (
            maxSize > 0 &&
            file.size / 1024 > maxSize
        ) {

            setAttachmentErrors(prev => ({
                ...prev,
                [id]: `Maximum allowed file size is ${requirement.max_file_size_mb} MB.`,
            }));

            return;
        }

        setAttachmentErrors(prev => ({
            ...prev,
            [id]: null,
        }));

        setAttachments(prev => ({
            ...prev,
            [id]: file,
        }));

    }


    function renderDocumentField(field) {

        const name = `fields.${field.field_key}`;

        const options = (
            field.options ?? []
        ).map(option => ({
            value: getOptionValue(option),
            label: getOptionLabel(option),
        }));

        switch (field.field_type) {

            case "textarea":

                return (
                    <TextAreaField
                        key={field.id}
                        name={name}
                        label={field.name}
                        rows={4}
                        required={field.is_required}
                        hint={field.description}
                    />
                );

            case "number":

                return (
                    <TextField
                        key={field.id}
                        name={name}
                        label={field.name}
                        type="number"
                        required={field.is_required}
                        hint={field.description}
                    />
                );

            case "date":

                return (
                    <TextField
                        key={field.id}
                        name={name}
                        label={field.name}
                        type="date"
                        required={field.is_required}
                        hint={field.description}
                    />
                );

            case "select":

                return (
                    <SelectField
                        key={field.id}
                        name={name}
                        label={field.name}
                        options={options}
                        required={field.is_required}
                        hint={field.description}
                    />
                );

            case "radio": {

                const value = form.getValue(name);

                return (
                    <div key={field.id} className="space-y-2">

                        <label className="block text-sm font-medium text-slate-700">
                            {field.name}
                            {field.is_required && (
                                <span className="ml-1 text-red-500">*</span>
                            )}
                        </label>

                        {field.description && (
                            <p className="text-xs text-slate-500">
                                {field.description}
                            </p>
                        )}

                        {options.map(option => (

                            <label
                                key={String(option.value)}
                                className="flex items-center gap-2 text-sm text-slate-700"
                            >
                                <input
                                    type="radio"
                                    name={name}
                                    value={option.value}
                                    checked={
                                        String(value ?? "") ===
                                        String(option.value)
                                    }
                                    onChange={() =>
                                        form.setValue(name, option.value)
                                    }
                                    className="text-blue-600"
                                />

                                {option.label}

                            </label>

                        ))}

                        {form.getError(name) && (
                            <p className="text-xs text-red-600">
                                {form.getError(name)}
                            </p>
                        )}

                    </div>
                );
            }

            case "checkbox": {

                const value = form.getValue(name, []);

                const selectedValues = Array.isArray(value)
                    ? value
                    : [];

                return (
                    <div key={field.id} className="space-y-2">

                        <label className="block text-sm font-medium text-slate-700">
                            {field.name}
                            {field.is_required && (
                                <span className="ml-1 text-red-500">*</span>
                            )}
                        </label>

                        {field.description && (
                            <p className="text-xs text-slate-500">
                                {field.description}
                            </p>
                        )}

                        {options.map(option => (

                            <label
                                key={String(option.value)}
                                className="flex items-center gap-2 text-sm text-slate-700"
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedValues.some(
                                        item =>
                                            String(item) ===
                                            String(option.value)
                                    )}
                                    onChange={event => {

                                        const updated = event.target.checked

                                            ? [
                                                ...selectedValues,
                                                option.value,
                                            ]

                                            : selectedValues.filter(
                                                item =>
                                                    String(item) !==
                                                    String(option.value)
                                            );

                                        form.setValue(name, updated);

                                    }}
                                    className="rounded text-blue-600"
                                />

                                {option.label}

                            </label>

                        ))}

                        {form.getError(name) && (
                            <p className="text-xs text-red-600">
                                {form.getError(name)}
                            </p>
                        )}

                    </div>
                );
            }

            default:

                return (
                    <TextField
                        key={field.id}
                        name={name}
                        label={field.name}
                        required={field.is_required}
                        hint={field.description}
                    />
                );
        }

    }


    function submit(event) {

        event.preventDefault();

        const errors = {};

        requirements.forEach(requirement => {

            if (
                requirement.is_required &&
                !attachments[requirement.id]
            ) {
                errors[requirement.id] =
                    "This supporting document is required.";
            }

        });

        setAttachmentErrors(errors);

        if (Object.values(errors).some(Boolean)) {
            return;
        }

        onSubmit(attachments);

    }


    return (

        <form
            onSubmit={submit}
            className="space-y-8"
        >

            <FormSection title="RESIDENT INFORMATION">

                <FormGrid columns={1}>

                    <SelectField
                        name="resident_id"
                        label="Resident"
                        options={residents}
                        isLoading={loadingResidents}
                        onChange={handleResidentChange}
                        required
                    />

                    {selectedResident && (

                        <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">

                            <p>
                                <strong>Resident:</strong>{" "}
                                {selectedResident.label ?? selectedResident.name}
                            </p>

                            {selectedResident.email && (
                                <p className="mt-1">
                                    Email: {selectedResident.email}
                                </p>
                            )}

                            {selectedResident.mobile_number && (
                                <p className="mt-1">
                                    Mobile: {selectedResident.mobile_number}
                                </p>
                            )}

                            <p className="mt-2 text-xs text-slate-500">
                                This resident will be both the requester and document beneficiary.
                            </p>

                        </div>

                    )}

                </FormGrid>

            </FormSection>


            <FormSection title="DOCUMENT INFORMATION">

                <FormGrid columns={1}>

                    <SelectField
                        name="document_type_id"
                        label="Document Type"
                        options={documentTypes.map(type => ({
                            ...type,
                            value: type.id,
                            label: type.name,
                        }))}
                        isLoading={loadingDocumentTypes}
                        isDisabled={!form.getValue("resident_id")}
                        onChange={handleDocumentTypeChange}
                        required
                    />

                    {selectedDocumentType && (

                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">

                            <div className="flex items-center justify-between gap-4">

                                <div>
                                    <p className="font-medium text-slate-800">
                                        {selectedDocumentType.name}
                                    </p>

                                    {selectedDocumentType.description && (
                                        <p className="mt-1 text-sm text-slate-500">
                                            {selectedDocumentType.description}
                                        </p>
                                    )}
                                </div>

                                <div className="shrink-0 text-right">
                                    <p className="text-xs text-slate-500">
                                        Document Fee
                                    </p>

                                    <p className="text-lg font-semibold text-slate-800">
                                        ₱{Number(
                                            selectedDocumentType.fee
                                        ).toLocaleString("en-PH", {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })}
                                    </p>
                                </div>

                            </div>

                        </div>

                    )}

                </FormGrid>

            </FormSection>


            {selectedDocumentType && requirements.length > 0 && (

                <FormSection title="REQUIRED DOCUMENTS">

                    <div className="space-y-5">

                        {requirements.map(requirement => {

                            const accept = (
                                requirement.allowed_file_types ?? ""
                            )
                                .split(",")
                                .map(type => type.trim())
                                .filter(Boolean)
                                .map(type => `.${type}`)
                                .join(",");

                            return (

                                <div
                                    key={requirement.id}
                                    className="space-y-2"
                                >

                                    <label className="block text-sm font-medium text-slate-700">
                                        {requirement.name}

                                        {requirement.is_required && (
                                            <span className="ml-1 text-red-500">*</span>
                                        )}
                                    </label>

                                    {requirement.description && (
                                        <p className="text-xs text-slate-500">
                                            {requirement.description}
                                        </p>
                                    )}

                                    <input
                                        type="file"
                                        accept={accept || undefined}
                                        onChange={event =>
                                            handleAttachmentChange(
                                                requirement,
                                                event.target.files?.[0] ?? null
                                            )
                                        }
                                        disabled={loading}
                                        className="
                                            block w-full rounded-lg
                                            border border-slate-300
                                            bg-white text-sm
                                            file:mr-4 file:border-0
                                            file:bg-slate-100
                                            file:px-4 file:py-2
                                            file:text-sm
                                            file:font-medium
                                            hover:file:bg-slate-200
                                        "
                                    />

                                    <p className="text-xs text-slate-500">
                                        Allowed formats:{" "}
                                        {requirement.allowed_file_types || "Any"}

                                        {requirement.max_file_size_mb && (
                                            <>
                                                {" "}· Maximum size:{" "}
                                                {requirement.max_file_size_mb} MB
                                            </>
                                        )}
                                    </p>

                                    {attachments[requirement.id] && (
                                        <p className="text-xs text-green-700">
                                            Selected: {attachments[requirement.id].name}
                                        </p>
                                    )}

                                    {attachmentErrors[requirement.id] && (
                                        <p className="text-xs text-red-600">
                                            {attachmentErrors[requirement.id]}
                                        </p>
                                    )}

                                </div>

                            );

                        })}

                    </div>

                </FormSection>

            )}


            <FormSection title="PURPOSE">

                <FormGrid columns={1}>

                    <TextAreaField
                        name="purpose"
                        label="Purpose of Request"
                        rows={4}
                        required
                    />

                </FormGrid>

            </FormSection>


            {selectedDocumentType && fields.length > 0 && (

                <FormSection title="ADDITIONAL INFORMATION">

                    <FormGrid columns={2}>

                        {fields.map(renderDocumentField)}

                    </FormGrid>

                </FormSection>

            )}


            <FormSection title="DELIVERY INFORMATION">

                <FormGrid columns={1}>

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">

                        <p className="text-sm font-medium text-slate-800">
                            Pickup
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            This is a walk-in request. The document will be collected at the barangay office.
                        </p>

                    </div>

                    <TextAreaField
                        name="remarks"
                        label="Remarks"
                        rows={3}
                    />

                </FormGrid>

            </FormSection>


            {selectedDocumentType?.requires_payment && (

                <FormSection title="CASH PAYMENT INFORMATION">

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">

                        <div className="flex items-center justify-between gap-4">

                            <div>
                                <p className="font-medium text-slate-800">
                                    Over-the-counter payment
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    Cash payment will be recorded automatically when this request is submitted.
                                </p>
                            </div>

                            <p className="shrink-0 text-lg font-semibold text-slate-800">
                                ₱{Number(
                                    selectedDocumentType.fee
                                ).toLocaleString("en-PH", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                })}
                            </p>

                        </div>

                    </div>

                    <FormGrid columns={1}>

                        <TextField
                            name="reference_no"
                            label="Cash Receipt / Reference Number"
                            hint="Optional. Enter the receipt or reference number, if available."
                        />

                    </FormGrid>

                </FormSection>

            )}


            <FormActions justify="end">

                <div className="flex gap-3">

                    <DefaultButton
                        type="button"
                        icon={XMarkIcon}
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </DefaultButton>

                    <PrimaryButton
                        type="submit"
                        icon={CheckIcon}
                        loading={loading}
                        disabled={
                            loading ||
                            !form.getValue("resident_id") ||
                            !form.getValue("document_type_id")
                        }
                    >
                        Create Walk-in Request
                    </PrimaryButton>

                </div>

            </FormActions>

        </form>

    );

}
