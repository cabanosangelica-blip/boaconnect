import {
    TextField,
    SwitchField,
} from "../forms";

import FormSection from "../forms/FormSection";
import useFormContext from "../../hooks/useFormContext";

export default function ReportTypeForm() {

    const {

        values,

        errors,

        setValue,

    } = useFormContext();

    return (

        <div className="space-y-5">

            <FormSection

                title="Report Type"

                description="Provide the report type."

            >
                

            <TextField

                label="Report Type"

                name="report_type"

                value={values.report_type}

                error={errors.report_type}

                onChange={(e)=>
                    
                    setValue(
                        
                        "report_type",
                        
                        e.target.value
                        
                    )
                    
                }

                />

            </FormSection>

            <FormSection

                title="Status"

                description="Enable or disable this report type."

            >

                <SwitchField

                    name="is_active"

                    trueLabel="Active"

                    falseLabel="Inactive"

                />

            </FormSection>

        </div>

    );

}