import { useEffect } from "react";

import useReportTypes from "./useReportTypes";
import useForm from "./useForm";

import { notify } from "../notifications";

const initialValues = {

    id: null,

    reportType: "",

    is_active: true,

};

export default function useReportTypeForm({

    reportType,

    open,

    onClose,

    onSuccess,

}) {

    const {

        store,

        update,

    } = useReportTypes();

    const form = useForm(initialValues);

    useEffect(() => {

        if (!open) {

            return;

        }

        form.initialize(

            reportType
                ? {
                    ...initialValues,
                    ...reportType,
                }
                : initialValues

        );

    }, [

        open,

        reportType,

    ]);

    async function handleSubmit(e) {

        e?.preventDefault();

        const action =

            reportType

                ? update

                : store;

        // console.log("ETHNICITY FORM DATA:", {
        //     id: form.getValue("id"),
        //     ethnicity: form.getValue("ethnicity"),
        //     is_active: form.getValue("is_active"),
        // });

        await notify.promise(

            form.submit(action),

            {

                loading:

                    reportType

                        ? "Updating Report Type..."

                        : "Creating Report Type...",

                success:

                    reportType

                        ? "Report Type updated successfully."

                        : "Report Type created successfully.",

                error: (error) =>

                    error.response?.data?.message ??

                    "Unable to save report type.",

            }

        );

        onSuccess?.();

        onClose?.();

    }

    return {

        form,

        handleSubmit,

        title:

            reportType

                ? "Edit Report Type"

                : "Create Report Type",

        subtitle:

            reportType

                ? "Update report type information."

                : "Create a new report type.",

        submitLabel:

            reportType

                ? "Update Report Type"

                : "Create Report Type",

    };

}