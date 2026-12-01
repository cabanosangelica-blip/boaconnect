import { useState } from "react";
import { useNavigate } from "react-router-dom";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";

import { UsersIcon, PrinterIcon, } from "@heroicons/react/24/outline";

import { DataTable } from "../../components/datatable";
import DetailsModal from "../../components/modal/DetailsModal";
import HouseholdDetailsModal from "../../components/households/HouseholdDetailsModal";
import useModal from "../../hooks/useModal";

import useHouseholds from "../../hooks/useHouseholds";

export default function HouseholdListPage() {

    const navigate = useNavigate();

    const modal = useModal();

    const [selectedHouseholdId, setSelectedHouseholdId] = useState(null);

    const {

        households,

        loading,

        pagination,

        table,

        refresh,
        print,

    } = useHouseholds();

    // console.log(table.requestParams);

    const columns = [

        {

            key:"household_no",

            title:"Household No",

            sortable:true,

        },

        {

            key:"household_name",

            title:"Household Name",

            sortable:true,

        },

        {
            key: "household_head",
            title: "Household Head",
        },

        {

            key:"complete_address",

            title:"Complete Address",

        },

        {

            key:"no_of_family",

            title:"No. of Family/ies",

            sortable:true,

        },

        {

            key:"no_of_hh_member",

            title:"No. of Members",

            sortable:true,

        },

        {

            key:"monthly_income",

            title:"Monthly Income",

            sortable:true,

            render:(row)=>

                Number(row.monthly_income).toLocaleString(),

        },
    ];

    return (

        <PageContainer>

            <PageHeader />

            <DataTable

                columns={columns}

                rows={households}

                loading={loading}

                pagination={pagination}

                table={table}

                onRefresh={refresh}

                onCreate={()=>

                    navigate("/households/create")

                }

                actions={{

                    edit: (row)=> navigate(`/households/${row.id}/edit`),

                    // delete: (row)=> confirmDelete(row),

                    view: {
                        label: "Details",
                        onClick: (row) => {
                            setSelectedHouseholdId(row.id);
                            modal.show();
                        },
                    },

                    members: {
                        label: "Members",
                        title: "View Household Members",
                        icon: UsersIcon,
                        color: "blue",
                        onClick: (row) =>
                            navigate(`/households/${row.id}/members`),
                    },

                    print: {
                        label: "Print",
                        title: "Print Household Profile",
                        icon: PrinterIcon,
                        color: "blue",
                        onClick: (row) => print(row.id),
                    },

                }}

            />

            <DetailsModal
                open={modal.open}
                onClose={() => {
                    modal.hide();
                    setSelectedHouseholdId(null);
                }}
                title="Household Information"
                subtitle="View household details"
                size="lg"
            >
                {selectedHouseholdId && (
                    <HouseholdDetailsModal
                        householdId={selectedHouseholdId}
                    />
                )}
            </DetailsModal>

        </PageContainer>

    );

}