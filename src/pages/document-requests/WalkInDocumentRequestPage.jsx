
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";
import PageCard from "../../components/common/PageCard";

import FormProvider from "../../components/forms/FormProvider";
import WalkInDocumentRequestForm from "../../components/document-requests/WalkInDocumentRequestForm";

import useAuth from "../../hooks/useAuth";
import useForm from "../../hooks/useForm";

import residentService from "../../services/residentService";
import documentTypeService from "../../services/documentTypeService";
import documentRequestService from "../../services/documentRequestService";

import { notify } from "../../notifications";


function getResponseData(response) {
    return response.data?.data ?? response.data ?? [];
}


export default function WalkInDocumentRequestPage() {

    const navigate = useNavigate();

    const { user } = useAuth();

    const form = useForm({
        defaultValues: {
            resident_id: null,
            document_type_id: null,
            purpose: "",
            remarks: "",
            reference_no: "",
            delivery_method: "pickup",
            fields: {},
        },
    });

    const residentId = form.values.resident_id;

    /*
    |--------------------------------------------------------------------------
    | Residents
    |--------------------------------------------------------------------------
    */

    const residentsQuery = useQuery({
        queryKey: [
            "walk-in-residents",
            user?.barangay_id,
        ],

        queryFn: async () => {
            const response =
                await residentService.availableForWalkIn();

            return getResponseData(response);
        },

        enabled: Boolean(user?.barangay_id),
    });

    /*
    |--------------------------------------------------------------------------
    | Available Document Types
    |--------------------------------------------------------------------------
    */

    const documentTypesQuery = useQuery({
        queryKey: [
            "walk-in-document-types",
            residentId,
        ],

        queryFn: async () => {
            const response =
                await documentTypeService.available(residentId);

            return getResponseData(response);
        },

        enabled: Boolean(residentId),
    });

    const residents = residentsQuery.data ?? [];

    const documentTypes = (
        documentTypesQuery.data ?? []
    ).filter(
        (documentType) => documentType.is_active
    );

    /*
    |--------------------------------------------------------------------------
    | Submit
    |--------------------------------------------------------------------------
    */

    async function submitStore(attachments) {

        await notify.create({

            promise: form.submit(async values => {

                const payload = new FormData();

                payload.append(
                    "requester_id",
                    values.resident_id
                );

                payload.append(
                    "requested_for_resident_id",
                    values.resident_id
                );

                payload.append(
                    "barangay_id",
                    user.barangay_id
                );

                payload.append(
                    "document_type_id",
                    values.document_type_id
                );

                payload.append(
                    "purpose",
                    values.purpose
                );

                payload.append(
                    "delivery_method",
                    "pickup"
                );

                if (values.remarks) {
                    payload.append(
                        "remarks",
                        values.remarks
                    );
                }

                if (values.reference_no) {
                    payload.append(
                        "reference_no",
                        values.reference_no
                    );
                }

                Object.entries(values.fields ?? {}).forEach(
                    ([key, value]) => {

                        if (Array.isArray(value)) {

                            value.forEach(item => {
                                payload.append(
                                    `fields[${key}][]`,
                                    item
                                );
                            });

                        } else if (
                            value !== null &&
                            value !== undefined
                        ) {

                            payload.append(
                                `fields[${key}]`,
                                value
                            );

                        }

                    }
                );

                Object.entries(attachments).forEach(
                    ([requirementId, file]) => {

                        payload.append(
                            `attachments[${requirementId}]`,
                            file
                        );

                    }
                );

                return documentRequestService.walkIn(payload);

            }),

            entity: "Walk-in Document Request",

            onSuccess: () =>

                navigate("/document-requests", {
                    replace: true,
                }),

        });
    }

    return (

        <PageContainer>

            <PageHeader />

            <PageCard>

                <FormProvider form={form}>

                    <WalkInDocumentRequestForm
                        residents={residents}
                        documentTypes={documentTypes}
                        loading={
                            form.processing ||
                            residentsQuery.isLoading ||
                            documentTypesQuery.isLoading
                        }
                        loadingResidents={residentsQuery.isLoading}
                        loadingDocumentTypes={documentTypesQuery.isFetching}
                        onSubmit={submitStore}
                        onCancel={() =>
                            navigate("/document-requests")
                        }
                    />

                </FormProvider>

            </PageCard>

        </PageContainer>

    );
}
