import FormModal from "../modal/FormModal";

import ReportTypeForm from "./ReportTypeForm";

import useReportTypeForm from "../../hooks/useReportTypeForm";

export default function ReportTypeModal({

    open,

    reportType,

    onClose,

    onSuccess,

}) {

    const {

        form,

        loading,

        handleSubmit,

        title,

        subtitle,

        submitLabel,

    } = useReportTypeForm({

        reportType,

        open,

        onClose,

        onSuccess,

    });

    return (

        <FormModal

            open={open}

            onClose={onClose}

            form={form}

            loading={loading}

            processing={form.processing}

            title={title}

            subtitle={subtitle}

            submitLabel={submitLabel}

            onSubmit={handleSubmit}

        >

            <ReportTypeForm />

        </FormModal>

    );

}