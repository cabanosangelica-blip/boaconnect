import { useState, useEffect } from "react";

import SectionCard from "../common/SectionCard";
import DescriptionGrid from "../common/DescriptionGrid";
import DescriptionItem from "../common/DescriptionItem";
import LoadingSpinner from "../common/LoadingSpinner";

import useHouseholds from "../../hooks/useHouseholds";

export default function HouseholdDetailsModal({
    householdId,
}) {

    const {
        show,
    } = useHouseholds();

    const [household, setHousehold] = useState(null);

    async function loadHousehold() {

        const data = await show(householdId);

        setHousehold(data);

    }

    useEffect(() => {

        loadHousehold();

    }, [householdId]);

    if (!household) {

        return <LoadingSpinner />;

    }

    return (

        <div className="space-y-6">

            {/* Household Information */}
            <SectionCard title="Household Information">

                <DescriptionGrid>

                    <DescriptionItem
                        label="Household Number"
                        value={household.household_no}
                    />

                    <DescriptionItem
                        label="Household Name"
                        value={household.household_name}
                    />

                    <DescriptionItem
                        label="Household Head"
                        value={household.household_head}
                    />

                    <DescriptionItem
                        label="Number of Families"
                        value={household.no_of_family}
                    />

                    <DescriptionItem
                        label="Number of Members"
                        value={household.no_of_hh_member}
                    />

                    <DescriptionItem
                        label="Number of Migrant Members"
                        value={household.no_of_migrant}
                    />

                </DescriptionGrid>

            </SectionCard>

            {/* Household Classification */}
            <SectionCard title="Household Classification">

                <DescriptionGrid>

                    <DescriptionItem
                        label="Household Type"
                        value={
                            household.household_type_other ||
                            household.household_type_name
                        }
                    />

                    <DescriptionItem
                        label="Tenure Status"
                        value={
                            household.tenure_status_other ||
                            household.tenure_status_name
                        }
                    />

                    <DescriptionItem
                        label="Household Unit"
                        value={
                            household.household_unit_other ||
                            household.household_unit_name
                        }
                    />

                </DescriptionGrid>

            </SectionCard>

            {/* Address */}
            <SectionCard title="Address">

                <DescriptionGrid>

                    <DescriptionItem
                        label="Region"
                        value={household.region}
                    />

                    <DescriptionItem
                        label="Province"
                        value={household.province}
                    />

                    <DescriptionItem
                        label="City / Municipality"
                        value={household.city}
                    />

                    <DescriptionItem
                        label="Barangay"
                        value={household.barangay}
                    />

                    <DescriptionItem
                        label="Sitio / Purok"
                        value={household.sitio_purok}
                    />

                    <DescriptionItem
                        label="House No."
                        value={household.house_no}
                    />

                    <DescriptionItem
                        label="Street Name"
                        value={household.street_name}
                    />

                    <DescriptionItem
                        label="Subdivision"
                        value={household.subdivision}
                    />

                    <DescriptionItem
                        label="ZIP Code"
                        value={household.zip_code}
                    />

                    <DescriptionItem
                        label="Complete Address"
                        value={household.complete_address}
                    />

                </DescriptionGrid>

            </SectionCard>

            {/* Income Information */}
            <SectionCard title="Income Information">

                <DescriptionGrid>

                    <DescriptionItem
                        label="Monthly Household Income"
                        value={
                            household.monthly_income != null
                                ? Number(
                                    household.monthly_income
                                ).toLocaleString("en-PH", {
                                    style: "currency",
                                    currency: "PHP",
                                })
                                : "-"
                        }
                    />

                </DescriptionGrid>

            </SectionCard>

        </div>

    );

}
