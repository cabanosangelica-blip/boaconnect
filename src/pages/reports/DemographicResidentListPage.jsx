import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";
import PageCard from "../../components/common/PageCard";
import DetailsModal from "../../components/modal/DetailsModal";
import ResidentDetailsModal from "../../components/residents/ResidentDetailsModal";
import { DataTable } from "../../components/datatable";
import { DefaultButton } from "../../components/button";

import { PrinterIcon } from "@heroicons/react/24/outline";

import useDemographicResidents from "../../hooks/useDemographicResidents";
import useResident from "../../hooks/useResident";
import useModal from "../../hooks/useModal";

const sectorLabels = {
    employed: "Employed",
    unemployed: "Unemployed",
    senior_citizen: "Senior Citizens",
    pwd: "Persons with Disability (PWD)",
    indigenous: "Indigenous People",
    student: "Students",
    osy: "Out-of-School Youth (OSY)",
    solo_parent: "Solo Parents",
};

const registrableSectors = [
    "senior_citizen",
    "pwd",
    "solo_parent",
];

const ageGroupLabels = {
    "0_5": "0–5 years old",
    "6_12": "6–12 years old",
    "13_17": "13–17 years old",
    "18_24": "18–24 years old",
    "25_34": "25–34 years old",
    "35_44": "35–44 years old",
    "45_59": "45–59 years old",
    "60_plus": "60 years old and above",
};

const civilStatusLabels = {
    single: "Single/Never Married",
    married: "Married",
    common_law: "Common Law/Live-in",
    widowed: "Widowed",
    divorced: "Divorced",
    separated: "Separated",
    annulled: "Annulled",
    unknown: "Unknown",
    not_specified: "Not Specified",
};

const bloodTypeLabels = {
    "A+": "A+",
    "O+": "O+",
    "B+": "B+",
    "AB+": "AB+",
    "A-": "A-",
    "O-": "O-",
    "B-": "B-",
    "AB-": "AB-",
    Unknown: "Unknown",
    not_specified: "Not Specified",
};

const voterCategoryLabels = {
    registered: "Registered",
    not_registered: "Non-registered",
};

const governmentAssistanceLabels = {
    "4ps": "4Ps",
    tupad: "TUPAD",
    slp: "SLP",
    others: "Others",
    not_specified: "Not Specified",
};

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

export default function DemographicResidentListPage() {
    const [searchParams, setSearchParams] = useSearchParams();

    const modal = useModal();
    const { print } = useResident();

    const [selectedResidentId, setSelectedResidentId] = useState(null);

    // Keep filters stable between renders.
    const queryString = searchParams.toString();

    const residentFilters = useMemo(() => {
        const params = new URLSearchParams(queryString);

        return Object.fromEntries(params.entries());
    }, [queryString]);

    const {
        residents,
        loading,
        pagination,
        table,
        refresh,
    } = useDemographicResidents(residentFilters);

    const sectorCode = residentFilters.sector_code;
    const sex = residentFilters.sex;
    const ageGroup = residentFilters.age_group;
    const attainment = residentFilters.highest_educ_attainment;
    const civilStatus = residentFilters.civil_status;
    const bloodType = residentFilters.blood_type;
    const voterCategory = residentFilters.voter_category;
    const governmentAssistance = residentFilters.govt_asst_progam;

    const registrationStatus =
        residentFilters.registration_status ?? "all";

    const showRegistrationFilter =
        registrableSectors.includes(sectorCode);

    let description = "Showing all resident records.";

    if (sectorCode) {
        description = `Residents classified under ${sectorLabels[sectorCode] ?? sectorCode}.`;

        if (showRegistrationFilter) {
            if (registrationStatus === "registered") {
                description += " Showing registered members.";
            } else if (registrationStatus === "unregistered") {
                description += " Showing non-registered members.";
            } else {
                description += " Showing all members, registered and non-registered.";
            }
        }
    } else if (sex) {
        description = `Showing ${sex.toLowerCase()} residents.`;
    } else if (ageGroup) {
        description = `Showing residents aged ${ageGroupLabels[ageGroup] ?? ageGroup}.`;
    } else if (attainment) {
        description = `Showing residents with educational attainment: ${attainment}.`;
    } else if (civilStatus) {
        description = `Showing residents with civil status: ${civilStatusLabels[civilStatus] ?? civilStatus}.`;
    } else if (bloodType) {
        description = `Showing residents with blood type: ${bloodTypeLabels[bloodType] ?? bloodType}.`;
    } else if (voterCategory) {
        description = `Showing ${voterCategoryLabels[voterCategory] ?? voterCategory} voters.`;
    } else if (governmentAssistance) {
        description = `Showing residents under government assistance: ${governmentAssistanceLabels[governmentAssistance] ?? governmentAssistance}.`;
    }

    const columns = [
        {
            key: "full_name",
            title: "RESIDENT NAME",
            sortable: true,
        },
        {
            key: "sex",
            title: "SEX",
            sortable: true,
            render: (row) => row.sex || "—",
        },
        {
            key: "age",
            title: "AGE",
            sortable: true,
            render: (row) => row.age ?? "—",
        },
        {
            key: "highest_educ_attainment_name",
            title: "EDUCATIONAL ATTAINMENT",
            sortable: true,
            render: (row) =>
                row.highest_educ_attainment_name || "—",
        },
        {
            key: "barangay_name",
            title: "BARANGAY",
            sortable: true,
            render: (row) => row.barangay_name || "—",
        },
    ];

    const handleRegistrationStatusChange = (event) => {
        const value = event.target.value;

        setSearchParams((currentParams) => {
            const params = new URLSearchParams(currentParams);

            if (value === "all") {
                params.delete("registration_status");
            } else {
                params.set("registration_status", value);
            }

            return params;
        });
    };

    const handlePrintList = () => {
        if (!residents.length) {
            return;
        }

        const printWindow = window.open("", "_blank", "width=1000,height=700");

        if (!printWindow) {
            modal.error("Unable to open the print window. Please allow pop-ups for this site.");
            return;
        }

        const barangays = [
            ...new Set(
                residents
                    .map((resident) => resident.barangay_name)
                    .filter(Boolean)
            ),
        ];

        const barangayLabel = barangays.length === 1
            ? barangays[0]
            : "Multiple Barangays";

        const filters = [];

        if (sectorCode) {
            filters.push(sectorLabels[sectorCode] ?? sectorCode);
        }

        if (sex) {
            filters.push(`Sex: ${sex}`);
        }

        if (ageGroup) {
            filters.push(`Age Group: ${ageGroupLabels[ageGroup] ?? ageGroup}`);
        }

        if (attainment) {
            filters.push(`Educational Attainment: ${attainment}`);
        }

        if (civilStatus) {
            filters.push(
                `Civil Status: ${civilStatusLabels[civilStatus] ?? civilStatus}`
            );
        }

        if (bloodType) {
            filters.push(
                `Blood Type: ${bloodTypeLabels[bloodType] ?? bloodType}`
            );
        }

        if (voterCategory) {
            filters.push(
                `Voter Information: ${voterCategoryLabels[voterCategory] ?? voterCategory}`
            );
        }

        if (governmentAssistance) {
            filters.push(
                `Government Assistance: ${governmentAssistanceLabels[governmentAssistance] ?? governmentAssistance}`
            );
        }

        if (showRegistrationFilter && registrationStatus !== "all") {
            filters.push(
                registrationStatus === "registered"
                    ? "Registered"
                    : "Non-registered"
            );
        }

        const rows = residents.map((resident, index) => `
            <tr>
                <td class="number">${index + 1}</td>
                <td>${escapeHtml(resident.full_name)}</td>
                <td>${escapeHtml(resident.sex || "—")}</td>
                <td>${escapeHtml(resident.age ?? "—")}</td>
                <td>${escapeHtml(resident.highest_educ_attainment_name || "—")}</td>
                <td>${escapeHtml(resident.barangay_name || "—")}</td>
            </tr>
        `).join("");

        const printedAt = new Date().toLocaleString("en-PH", {
            dateStyle: "long",
            timeStyle: "short",
        });

        printWindow.onload = () => {
            printWindow.focus();
            printWindow.print();
        };

        printWindow.document.open();

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Resident Records</title>

                    <style>
                        @page {
                            size: A4 landscape;
                            margin: 15mm;
                        }

                        body {
                            font-family: Arial, sans-serif;
                            color: #1e293b;
                            font-size: 12px;
                        }

                        .header {
                            text-align: center;
                            margin-bottom: 20px;
                        }

                        .header h2 {
                            margin: 0 0 5px;
                            font-size: 18px;
                            text-transform: uppercase;
                        }

                        .header p {
                            margin: 3px 0;
                            color: #475569;
                        }

                        .report-info {
                            margin-bottom: 15px;
                        }

                        table {
                            width: 100%;
                            border-collapse: collapse;
                        }

                        th, td {
                            border: 1px solid #cbd5e1;
                            padding: 8px;
                            text-align: left;
                        }

                        th {
                            background: #dbeafe;
                            font-size: 10px;
                            text-transform: uppercase;
                        }

                        td.number {
                            width: 35px;
                            text-align: center;
                        }

                        tbody tr:nth-child(even) {
                            background: #f8fafc;
                        }

                        .footer {
                            margin-top: 15px;
                            font-size: 11px;
                            color: #64748b;
                            text-align: right;
                        }
                    </style>
                </head>

                <body>
                    <div class="header">
                        <h2>Resident Records</h2>
                        <p>${escapeHtml(barangayLabel)}</p>
                        <p>Demographic Resident Breakdown</p>
                    </div>

                    <div class="report-info">
                        <p><strong>Applied Filters:</strong>
                            ${escapeHtml(filters.length ? filters.join(" | ") : "None")}
                        </p>
                        <p><strong>Total Records:</strong> ${residents.length}</p>
                        <p><strong>Printed:</strong> ${escapeHtml(printedAt)}</p>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th>No.</th>
                                <th>Resident Name</th>
                                <th>Sex</th>
                                <th>Age</th>
                                <th>Educational Attainment</th>
                                <th>Barangay</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${rows}
                        </tbody>
                    </table>

                    <div class="footer">
                        BOAConnect - Demographic Resident Records
                    </div>
                </body>
            </html>
        `);

        printWindow.document.close();
    };

    return (
        <PageContainer>
            <PageHeader />

            <PageCard>
                <div className="space-y-1">
                    <h5 className="font-semibold text-slate-800">
                        Resident Records
                    </h5>

                    <p className="text-sm text-slate-500">
                        {description}
                    </p>
                </div>

                {showRegistrationFilter && (
                    <div className="mt-4 max-w-sm">
                        <label
                            htmlFor="registration_status"
                            className="mb-1 block text-sm font-medium text-slate-700"
                        >
                            Registration Status
                        </label>

                        <select
                            id="registration_status"
                            value={registrationStatus}
                            onChange={handleRegistrationStatusChange}
                            className="
                                w-full
                                rounded-lg
                                border border-slate-300
                                bg-white
                                px-3 py-2
                                text-sm text-slate-700
                                shadow-sm
                                focus:border-green-500
                                focus:outline-none
                                focus:ring-2
                                focus:ring-green-100
                            "
                        >
                            <option value="all">All Members</option>
                            <option value="registered">Registered</option>
                            <option value="unregistered">Non-registered</option>
                        </select>
                    </div>
                )}
                            </PageCard>

            <DataTable
                title="Residents"
                subtitle="Demographic resident breakdown"
                columns={columns}
                rows={residents}
                loading={loading}
                pagination={pagination}
                table={table}
                onRefresh={refresh}
                toolbarExtra={
                    <DefaultButton
                        onClick={handlePrintList}
                        icon={PrinterIcon}
                        size="sm"
                    >
                        Print List
                    </DefaultButton>
                }
                actions={{
                    view: {
                        label: "Details",
                        onClick: (row) => {
                            setSelectedResidentId(row.id);
                            modal.show();
                        },
                    },

                    print: {
                        label: "Print",
                        title: "Print Inhabitant Profile",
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
                    setSelectedResidentId(null);
                }}
                title="Resident Information"
                subtitle="View resident details"
                size="lg"
            >
                {selectedResidentId && (
                    <ResidentDetailsModal
                        residentId={selectedResidentId}
                    />
                )}
            </DetailsModal>
        </PageContainer>
    );
}
