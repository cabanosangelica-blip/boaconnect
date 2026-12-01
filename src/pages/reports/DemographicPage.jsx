import { useState, useEffect, useRef } from "react";

import {
    AcademicCapIcon,
    BriefcaseIcon,
    HomeIcon,
    UserGroupIcon,
    UserIcon,
    UserMinusIcon,
    PrinterIcon,
} from "@heroicons/react/24/outline";

import {
    BarChart,
    Bar,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import { useNavigate } from "react-router-dom";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";
import PageCard from "../../components/common/PageCard";
import DashboardCard from "../../components/common/DashboardCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";

import { getDemographicResidentsForPrint } from "../../api/residents.api";

import useAuth from "../../hooks/useAuth";
import useDashboard from "../../hooks/useDashboard";
import useBarangayOptions from "../../hooks/useBarangayOptions";

import useForm from "../../hooks/useForm";
import FormProvider from "../../components/forms/FormProvider";
import { SelectField } from "../../components/forms";
import { SuccessButton, OutlineButton } from "../../components/button";

export default function DemographicPage() {

    const navigate = useNavigate();

    const { user } = useAuth();

    const [filterChanging, setFilterChanging] = useState(false);
    const filterOverlayTimer = useRef(null);

    const [showAllEthnicities, setShowAllEthnicities] = useState(false);

    const role = user?.roles?.[0] ?? null;

    const isMunicipalRole = [
        "Super Administrator",
        "Administrator",
    ].includes(role);

    const canViewResidentBreakdown = [
        "Chairperson",
        "Secretary",
    ].includes(role);

    const {
        barangays,
        loading: barangaysLoading,
    } = useBarangayOptions();

    const barangayOptions = [
        {
            id: "",
            barangay: "All Barangays",
        },
        ...barangays,
    ];

    const filterForm = useForm({
        defaultValues: {
            barangay_id: "",
        },
    });

    const barangayId = filterForm.getValue("barangay_id");

    const dashboardParams = {
        ...(isMunicipalRole && barangayId !== "" && {
            barangay_id: Number(barangayId),
        }),
    };

    const {
        data,
        isLoading,
        isFetching,
        isError,
        error,
    } = useDashboard(dashboardParams);

    const households = data?.households ?? {};
    const residents =  data?.residents ?? {};

    const sectors = Array.isArray(residents?.sectors) ? residents.sectors : [];
    const sex = residents?.sex ?? {};
    const ageGroups = residents?.age_groups ?? [];
    const ethnicities = residents?.ethnicities ?? [];
    const educationalAttainment = residents?.educational_attainment ?? [];
    const civilStatuses = residents?.civil_statuses ?? [];
    const bloodTypes = residents?.blood_types ?? [];
    const voterInformation = residents?.voter_information ?? [];
    const governmentAssistance = residents?.government_assistance ?? [];

    const sectorChartData = sectors.map((sector) => ({
        label: sector.sector,
        sector_code: sector.sector_code,
        total: sector.total,
    }));

    const sexChartData = [
        { name: "Male", value: sex?.male ?? 0, sex: "male" },
        { name: "Female", value: sex?.female ?? 0, sex: "female" },
    ];

    const civilStatusChartData = civilStatuses;
    const bloodTypeChartData = bloodTypes;
    const voterInformationChartData = voterInformation;
    const governmentAssistanceChartData = governmentAssistance;

    const getChartPayload = (item) => item?.payload ?? item;

    const openResidentList = (filters = {}) => {
        if (!canViewResidentBreakdown) return;

        const params = new URLSearchParams(filters);

        navigate(`/demographics/demographic-residents?${params.toString()}`);
    };

    const escapeHtml = (value) => {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    };

    const getResidentAgeGroup = (age) => {
        if (age === null || age === undefined || age === "") {
            return "not_specified";
        }

        const value = Number(age);

        if (!Number.isFinite(value)) return "not_specified";
        if (value <= 5) return "0_5";
        if (value <= 12) return "6_12";
        if (value <= 17) return "13_17";
        if (value <= 24) return "18_24";
        if (value <= 34) return "25_34";
        if (value <= 44) return "35_44";
        if (value <= 59) return "45_59";

        return "60_plus";
    };

    const isNotSpecified = (value) =>
        value === null ||
        value === undefined ||
        String(value).trim() === "";

    const getResidentReportGroups = (category, records) => {
        const notSpecified = "Not Specified";

        // Build groups from chart data and ensure Not Specified exists only once.
        const makeGroups = (items, getKey, getLabel) => {
            const result = items.map((item) => ({
                key: String(getKey(item)),
                label: getLabel(item),
                residents: [],
            }));

            if (!result.some((item) => item.key === "not_specified")) {
                result.push({
                    key: "not_specified",
                    label: notSpecified,
                    residents: [],
                });
            }

            return result;
        };

        const addResidentsToGroups = (groups, getResidentKey) => {
            records.forEach((resident) => {
                const key = String(getResidentKey(resident));

                const group = groups.find((item) => item.key === key);

                if (group) {
                    group.residents.push(resident);
                } else {
                    const fallbackGroup = groups.find(
                        (item) => item.key === "not_specified"
                    );

                    fallbackGroup?.residents.push(resident);
                }
            });

            return groups;
        };

        switch (category) {
            case "sector": {
                const groups = sectors.map((item) => ({
                    key: String(item.sector_code),
                    label: item.sector,
                    residents: [],
                }));

                const notSpecifiedGroup = {
                    key: "not_specified",
                    label: notSpecified,
                    residents: [],
                };

                records.forEach((resident) => {
                    const residentSectors = resident.sectors ?? [];

                    if (residentSectors.length === 0) {
                        notSpecifiedGroup.residents.push(resident);
                        return;
                    }

                    let matchedSector = false;

                    residentSectors.forEach((residentSector) => {
                        const group = groups.find(
                            (item) =>
                                item.label === residentSector.sector_name
                        );

                        if (group) {
                            group.residents.push({
                                ...resident,
                                sector_registration: residentSector.registered,
                            });

                            matchedSector = true;
                        }
                    });

                    // Include residents whose sectors do not match the active
                    // sectors displayed in the chart.
                    if (!matchedSector) {
                        notSpecifiedGroup.residents.push(resident);
                    }
                });

                groups.push(notSpecifiedGroup);

                return groups;
            }

            case "sex": {
                const groups = [
                    { key: "male", label: "Male", residents: [] },
                    { key: "female", label: "Female", residents: [] },
                    {
                        key: "not_specified",
                        label: notSpecified,
                        residents: [],
                    },
                ];

                return addResidentsToGroups(groups, (resident) =>
                    isNotSpecified(resident.sex)
                        ? "not_specified"
                        : resident.sex.toLowerCase()
                );
            }

            case "age": {
                const groups = makeGroups(
                    ageGroups,
                    (item) => item.key,
                    (item) => item.label
                );

                return addResidentsToGroups(groups, (resident) =>
                    getResidentAgeGroup(resident.age)
                );
            }

            case "education": {
                const groups = makeGroups(
                    educationalAttainment,
                    (item) => item.value,
                    (item) => item.label
                );

                return addResidentsToGroups(groups, (resident) =>
                    isNotSpecified(resident.highest_educ_attainment)
                        ? "not_specified"
                        : resident.highest_educ_attainment
                );
            }

            case "civil-status": {
                const groups = makeGroups(
                    civilStatusChartData,
                    (item) => item.value,
                    (item) => item.label
                );

                return addResidentsToGroups(groups, (resident) =>
                    isNotSpecified(resident.civil_status)
                        ? "not_specified"
                        : resident.civil_status
                );
            }

            case "blood-type": {
                const groups = makeGroups(
                    bloodTypeChartData,
                    (item) => item.value,
                    (item) => item.label
                );

                return addResidentsToGroups(groups, (resident) =>
                    isNotSpecified(resident.blood_type)
                        ? "not_specified"
                        : resident.blood_type
                );
            }

            case "voter": {
                const groups = [
                    {
                        key: "registered",
                        label: "Registered",
                        residents: [],
                    },
                    {
                        key: "not_registered",
                        label: "Non-registered",
                        residents: [],
                    },
                ];

                return addResidentsToGroups(groups, (resident) =>
                    resident.registered_voter
                        ? "registered"
                        : "not_registered"
                );
            }

            case "assistance": {
                const groups = makeGroups(
                    governmentAssistanceChartData,
                    (item) => item.value,
                    (item) => item.label
                );

                return addResidentsToGroups(groups, (resident) =>
                    isNotSpecified(resident.govt_asst_progam)
                        ? "not_specified"
                        : resident.govt_asst_progam
                );
            }

            case "ethnicity": {
                const groups = makeGroups(
                    ethnicities,
                    (item) => item.id,
                    (item) => item.name
                );

                return addResidentsToGroups(groups, (resident) =>
                    isNotSpecified(resident.ethnicity_id)
                        ? "not_specified"
                        : resident.ethnicity_id
                );
            }

            default:
                return [];
        }
    };

    const printDemographicReport = async (category, title) => {
        if (!canViewResidentBreakdown) return;

        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            window.alert("Please allow popups to print the report.");
            return;
        }

        printWindow.document.write(`
            <html>
                <head>
                    <title>${escapeHtml(title)}</title>
                </head>
                <body style="font-family: Arial, sans-serif; padding: 30px;">
                    <p>Preparing report...</p>
                </body>
            </html>
        `);

        try {
            const response = await getDemographicResidentsForPrint();

            const records = response.data?.data ?? [];

            const groups = getResidentReportGroups(category, records);

            const barangayName =
                records[0]?.barangay_name ?? "Assigned Barangay";

            const totalResidents = records.length;

            const generatedAt = new Date().toLocaleString();

            const groupHtml = groups.map((group) => {
                const rows = group.residents.map((resident, index) => `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${escapeHtml(resident.full_name)}</td>
                        <td>${escapeHtml(resident.sex || "—")}</td>
                        <td>${escapeHtml(resident.age ?? "—")}</td>
                        <td>${escapeHtml(
                            resident.household?.household_no ?? "—"
                        )}</td>
                        <td>${escapeHtml(
                            resident.sitio_purok || "—"
                        )}</td>
                    </tr>
                `).join("");

                return `
                    <section class="group">
                        <h3>
                            ${escapeHtml(group.label)}
                            <span class="count">
                                (${group.residents.length})
                            </span>
                        </h3>

                        ${
                            group.residents.length
                                ? `
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>No.</th>
                                                <th>Resident Name</th>
                                                <th>Sex</th>
                                                <th>Age</th>
                                                <th>Household No.</th>
                                                <th>Sitio / Purok</th>
                                            </tr>
                                        </thead>
                                        <tbody>${rows}</tbody>
                                    </table>
                                `
                                : `<p class="empty">No residents under this category.</p>`
                        }
                    </section>
                `;
            }).join("");

            printWindow.document.open();

            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                    <head>
                        <title>${escapeHtml(title)}</title>

                        <style>
                            @page {
                                size: A4 landscape;
                                margin: 12mm;
                            }

                            body {
                                font-family: Arial, sans-serif;
                                color: #1e293b;
                                font-size: 11px;
                            }

                            .header {
                                text-align: center;
                                margin-bottom: 24px;
                            }

                            .header h1 {
                                font-size: 18px;
                                margin: 0 0 5px;
                            }

                            .header h2 {
                                font-size: 14px;
                                margin: 0 0 5px;
                            }

                            .header p {
                                margin: 4px 0;
                                color: #475569;
                            }

                            .group {
                                margin-bottom: 22px;
                                page-break-inside: auto;
                            }

                            .group h3 {
                                background: #f1f5f9;
                                padding: 8px;
                                font-size: 13px;
                                border: 1px solid #cbd5e1;
                                margin-bottom: 0;
                            }

                            .count {
                                font-weight: normal;
                                color: #475569;
                            }

                            table {
                                width: 100%;
                                border-collapse: collapse;
                            }

                            th, td {
                                border: 1px solid #cbd5e1;
                                padding: 6px 8px;
                                text-align: left;
                            }

                            th {
                                background: #e2e8f0;
                                font-weight: bold;
                            }

                            tr {
                                page-break-inside: avoid;
                            }

                            .empty {
                                padding: 10px;
                                border: 1px solid #cbd5e1;
                                margin-top: 0;
                            }

                            .footer {
                                margin-top: 25px;
                                text-align: right;
                                font-size: 10px;
                                color: #64748b;
                            }
                        </style>
                    </head>

                    <body>
                        <div class="header">
                            <h1>BARANGAY DEMOGRAPHIC REPORT</h1>
                            <h2>${escapeHtml(title)}</h2>
                            <p>${escapeHtml(barangayName)}</p>
                            <p>
                                Total Residents:
                                <strong>${totalResidents}</strong>
                            </p>
                            <p>Generated: ${escapeHtml(generatedAt)}</p>
                        </div>

                        ${groupHtml}

                        <div class="footer">
                            BOAConnect - Barangay Information System
                        </div>
                    </body>
                </html>
            `);

            printWindow.document.close();

            printWindow.focus();
            printWindow.print();

        } catch (error) {
            printWindow.document.open();

            printWindow.document.write(`
                <html>
                    <body style="font-family: Arial; padding: 30px;">
                        <h3>Unable to generate report</h3>
                        <p>
                            ${escapeHtml(
                                error.response?.data?.message ??
                                "An error occurred while retrieving resident records."
                            )}
                        </p>
                    </body>
                </html>
            `);

            printWindow.document.close();
        }
    };

    const PrintReportButton = ({ category, title }) => {
        if (!canViewResidentBreakdown) return null;

        return (
            <OutlineButton
                type="button"
                onClick={() => printDemographicReport(category, title)}
                icon={PrinterIcon}
                size="xs"
                rounded="md"
            >
                Print List
            </OutlineButton>
        );
    };

    useEffect(() => {

        if (isFetching) {
            if (filterOverlayTimer.current) {
                clearTimeout(filterOverlayTimer.current);
                filterOverlayTimer.current = null;
            }

            return;
        }

        if (filterChanging) {

            filterOverlayTimer.current = setTimeout(() => {

                setFilterChanging(false);

                filterOverlayTimer.current = null;

            }, 300);

        }

        return () => {

            if (filterOverlayTimer.current) {
                clearTimeout(filterOverlayTimer.current);
            }

        };

    }, [isFetching, filterChanging]);

    const chartColors = [
        "#16A34A",
        "#DC2626",
        "#7C3AED",
        "#2563EB",
        "#D97706",
        "#0891B2",
        "#DB2777",
        "#65A30D",
        "#9333EA",
        "#0D9488",
        "#EA580C",
        "#4F46E5",
    ];

    /*
    |--------------------------------------------------------------------------
    | Initial Loading
    |--------------------------------------------------------------------------
    */

    if (isLoading && !data) {
        return (
            <PageContainer>
                <PageHeader
                    title="Demographic Reports"
                    description="View household and resident demographic statistics."
                />
                <PageCard>
                
                    <div className="flex flex-col items-center justify-center py-12">

                        <LoadingSpinner
                            size="md"
                            text="Loading demographic data..."
                        />

                    </div>

                </PageCard>
            </PageContainer>
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Error
    |--------------------------------------------------------------------------
    */

    if (isError) {
        return (
            <PageContainer>
                <PageHeader
                    title="Demographic Reports"
                    description="View household and resident demographic statistics."
                />

                <PageCard>
                    <div className="py-8 text-center">
                        <p className="text-sm text-red-600">
                            Unable to load demographic data.
                        </p>

                        {error?.response?.data?.message && (
                            <p className="mt-2 text-sm text-slate-500">
                                {error.response.data.message}
                            </p>
                        )}
                    </div>
                </PageCard>
            </PageContainer>
        );
    }

    return (

        <PageContainer>

            <PageHeader />

            {/* =========================================================
                DASHBOARD FILTERS
            ========================================================= */}

            <FormProvider form={filterForm}>

                <PageCard
                    title="Filters"
                    className="mb-6"
                >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                        {isMunicipalRole && (
                            <SelectField
                                name="barangay_id"
                                label="Barangay"
                                options={barangayOptions.map(
                                    (barangay) => ({
                                        value: barangay.id,
                                        label: barangay.barangay,
                                    })
                                )}
                                disabled={barangaysLoading}
                                onChange={() =>
                                    setFilterChanging(true)
                                }
                            />
                        )}

                    </div>

                    {!isMunicipalRole && (
                        <p className="mt-1 text-sm text-slate-500">
                            Showing demographic statistics for your
                            assigned barangay.
                        </p>
                    )}
                </PageCard>

            </FormProvider>


            {/* ---------------------------------------------------------------- */}
            {/* Demographic Content */}
            {/* ---------------------------------------------------------------- */}

            <div className="relative">

                {filterChanging && (
                    <div
                        className="
                            absolute
                            inset-0
                            z-20
                            flex
                            items-start
                            justify-center
                            rounded-xl
                            bg-white/60
                            pt-16
                            backdrop-blur-[2px]
                        "
                    >
                        <LoadingSpinner
                            size="md"
                            text="Updating demographic data..."
                        />
                    </div>
                )}

                <div
                    className={
                        filterChanging
                            ? "pointer-events-none opacity-50"
                            : ""
                    }
                >

                    {/* ====================================================== */}
                    {/* Overview */}
                    {/* ====================================================== */}

                    <PageCard
                        title="Overview"
                        className="mb-6"
                    >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                            <DashboardCard
                                variant="stat-box"
                                title="Households"
                                value={
                                    households?.total ?? 0
                                }
                                icon={HomeIcon}
                            />

                            <DashboardCard
                                variant="stat-box"
                                title="Residents"
                                value={
                                    residents?.total ?? 0
                                }
                                icon={UserGroupIcon}
                            />

                            <DashboardCard
                                variant="stat-box"
                                title="Household Members"
                                value={
                                    households?.total_members ?? 0
                                }
                                icon={HomeIcon}
                            />

                            <DashboardCard
                                variant="stat-box"
                                title="Prenatal Monitoring (Current year)"
                                value={residents?.prenatal_monitoring ?? 0}
                                icon={UserIcon}
                            />

                            <DashboardCard
                                variant="stat-box"
                                title="Child Nutrition Monitoring (Current year)"
                                value={residents?.child_nutrition_monitoring ?? 0}
                                icon={UserGroupIcon}
                            />

                        </div>
                    </PageCard>

                    {/* ====================================================== */}
                    {/* Resident Statistics */}
                    {/* ====================================================== */}

                    <PageCard
                        title="Resident Statistics by Sector"
                        headerAction={
                            <PrintReportButton
                                category="sector"
                                title="Resident Statistics by Sector"
                            />
                        }
                        className="mb-6"
                    >
                        <div className="h-[420px]">

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >
                                <BarChart
                                    layout="vertical"
                                    data={sectorChartData}
                                    margin={{
                                        top: 10,
                                        right: 20,
                                        left: 20,
                                        bottom: 10,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                    />

                                    <XAxis
                                        type="number"
                                        allowDecimals={false}
                                    />

                                    <YAxis
                                        type="category"
                                        dataKey="label"
                                        width={120}
                                        tick={{
                                            fontSize: 12,
                                        }}
                                    />

                                    <Tooltip
                                        formatter={(value) => [
                                            value,
                                            "Residents",
                                        ]}
                                    />

                                    <Bar
                                        dataKey="total"
                                        name="Residents"
                                        radius={[0, 4, 4, 0]}
                                        onClick={(item) => {
                                            const payload = getChartPayload(item);

                                            openResidentList({
                                                sector_code: payload?.sector_code,
                                            });
                                        }}
                                        cursor={canViewResidentBreakdown ? "pointer" : "default"}
                                    >
                                        {sectorChartData.map((sector, index) => (
                                            <Cell
                                                key={sector.sector_code}
                                                fill={chartColors[index % chartColors.length]}
                                            />
                                        ))}
                                    </Bar>

                                </BarChart>
                            </ResponsiveContainer>

                        </div>
                    </PageCard>

                    {/* ====================================================== */}
                    {/* Sex & Age */}
                    {/* ====================================================== */}

                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                        {/* -------------------------------------------------- */}
                        {/* Sex Distribution */}
                        {/* -------------------------------------------------- */}

                        <PageCard title="Sex Distribution"
                            headerAction={
                                <PrintReportButton
                                    category="sex"
                                    title="Sex Distribution"
                                />
                            }
                        >

                            <div className="h-80">

                                {(sex?.male ?? 0) + (sex?.female ?? 0) === 0 ? (
                                    <div className="flex h-full items-center justify-center">
                                        <p className="text-sm text-slate-500">
                                            No sex data available.
                                        </p>
                                    </div>
                                ) : (
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <PieChart>

                                            <Pie
                                                data={sexChartData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="45%"
                                                outerRadius={100}
                                                innerRadius={55}
                                                paddingAngle={2}
                                            >
                                                {sexChartData.map((item, index) => (
                                                    <Cell
                                                        key={item.sex}
                                                        fill={index === 0 ? "#2563EB" : "#DB2777"}
                                                        cursor={canViewResidentBreakdown ? "pointer" : "default"}
                                                        onClick={() =>
                                                            openResidentList({ sex: item.sex })
                                                        }
                                                    />
                                                ))}
                                            </Pie>

                                            <Tooltip
                                                formatter={(value) => [
                                                    value,
                                                    "Residents",
                                                ]}
                                            />

                                            <Legend
                                                verticalAlign="bottom"
                                                height={36}
                                            />

                                        </PieChart>
                                    </ResponsiveContainer>
                                )}

                            </div>

                        </PageCard>

                        {/* -------------------------------------------------- */}
                        {/* Age Distribution */}
                        {/* -------------------------------------------------- */}

                        <PageCard
                            title="Age Distribution"
                            headerAction={
                                <PrintReportButton
                                    category="age"
                                    title="Age Distribution"
                                />
                            }
                        >

                            <div className="h-80">

                                {ageGroups.length === 0 ? (
                                    <div className="flex h-full items-center justify-center">
                                        <p className="text-sm text-slate-500">
                                            No age data available.
                                        </p>
                                    </div>
                                ) : (
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <BarChart
                                            data={ageGroups}
                                            margin={{
                                                top: 10,
                                                right: 10,
                                                left: 0,
                                                bottom: 10,
                                            }}
                                        >
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                            />

                                            <XAxis
                                                dataKey="label"
                                                tick={{
                                                    fontSize: 12,
                                                }}
                                            />

                                            <YAxis
                                                allowDecimals={false}
                                                tick={{
                                                    fontSize: 12,
                                                }}
                                            />

                                            <Tooltip
                                                formatter={(value) => [
                                                    value,
                                                    "Residents",
                                                ]}
                                            />

                                            <Bar
                                                dataKey="total"
                                                name="Residents"
                                                radius={[4, 4, 0, 0]}
                                                onClick={(item) => {
                                                    const payload = getChartPayload(item);

                                                    openResidentList({
                                                        age_group: payload?.key,
                                                    });
                                                }}
                                                cursor={canViewResidentBreakdown ? "pointer" : "default"}
                                            >
                                                <Cell fill="#16A34A" />
                                                <Cell fill="#DC2626" />
                                                <Cell fill="#7C3AED" />
                                                <Cell fill="#2563EB" />
                                                <Cell fill="#D97706" />
                                                <Cell fill="#0891B2" />
                                                <Cell fill="#DB2777" />
                                                <Cell fill="#65A30D" />
                                            </Bar>

                                        </BarChart>
                                    </ResponsiveContainer>
                                )}

                            </div>

                        </PageCard>

                    </div>

                    {/* ====================================================== */}
                    {/* Educational Attainment */}
                    {/* ====================================================== */}

                    <PageCard
                        title="Educational Attainment"
                        headerAction={
                            <PrintReportButton
                                category="education"
                                title="Educational Attainment"
                            />
                        }
                        className="mt-6"
                    >
                        <div className="h-[420px]">

                            {educationalAttainment.length === 0 ? (
                                <div className="flex h-full items-center justify-center">
                                    <p className="text-sm text-slate-500">
                                        No educational attainment data available.
                                    </p>
                                </div>
                            ) : (
                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >
                                    <BarChart
                                        data={educationalAttainment}
                                        layout="vertical"
                                        margin={{
                                            top: 10,
                                            right: 20,
                                            left: 20,
                                            bottom: 10,
                                        }}
                                    >
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                        />

                                        <XAxis
                                            type="number"
                                            allowDecimals={false}
                                        />

                                        <YAxis
                                            type="category"
                                            dataKey="label"
                                            width={140}
                                            tick={{
                                                fontSize: 12,
                                            }}
                                        />

                                        <Tooltip
                                            formatter={(value) => [
                                                value,
                                                "Residents",
                                            ]}
                                        />

                                        <Bar
                                            dataKey="total"
                                            name="Residents"
                                            radius={[0, 4, 4, 0]}
                                            onClick={(item) => {
                                                const payload = getChartPayload(item);

                                                openResidentList({
                                                    highest_educ_attainment: payload?.value,
                                                });
                                            }}
                                            cursor={canViewResidentBreakdown ? "pointer" : "default"}
                                        >
                                            <Cell fill="#16A34A" />
                                            <Cell fill="#DC2626" />
                                            <Cell fill="#7C3AED" />
                                            <Cell fill="#2563EB" />
                                            <Cell fill="#D97706" />
                                            <Cell fill="#0891B2" />
                                            <Cell fill="#DB2777" />
                                            <Cell fill="#65A30D" />
                                            <Cell fill="#16A34A" />
                                            <Cell fill="#DC2626" />
                                            <Cell fill="#7C3AED" />
                                            <Cell fill="#2563EB" />
                                            <Cell fill="#D97706" />
                                            <Cell fill="#0891B2" />
                                        </Bar>

                                    </BarChart>
                                </ResponsiveContainer>
                            )}

                        </div>
                    </PageCard>

                    {/* ====================================================== */}
                    {/* Civil Status & Blood Type */}
                    {/* ====================================================== */}

                    <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">

                        {/* -------------------------------------------------- */}
                        {/* Civil Status */}
                        {/* -------------------------------------------------- */}

                        <PageCard title="Civil Status Distribution"
                            headerAction={
                                <PrintReportButton
                                    category="civil-status"
                                    title="Civil Status Distribution"
                                />
                            }
                        >

                            <div
                                className="h-[380px]"
                            >
                                {civilStatusChartData.length === 0 ? (
                                    <div className="flex h-full items-center justify-center">
                                        <p className="text-sm text-slate-500">
                                            No civil status data available.
                                        </p>
                                    </div>
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={civilStatusChartData}
                                            layout="vertical"
                                            margin={{
                                                top: 10,
                                                right: 20,
                                                left: 20,
                                                bottom: 10,
                                            }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />

                                            <XAxis
                                                type="number"
                                                allowDecimals={false}
                                            />

                                            <YAxis
                                                type="category"
                                                dataKey="label"
                                                width={155}
                                                tick={{ fontSize: 11 }}
                                            />

                                            <Tooltip
                                                formatter={(value) => [
                                                    value,
                                                    "Residents",
                                                ]}
                                            />

                                            <Bar
                                                dataKey="total"
                                                name="Residents"
                                                radius={[0, 4, 4, 0]}
                                                onClick={(item) => {
                                                    const payload = getChartPayload(item);

                                                    openResidentList({
                                                        civil_status: payload?.value,
                                                    });
                                                }}
                                                cursor={
                                                    canViewResidentBreakdown
                                                        ? "pointer"
                                                        : "default"
                                                }
                                            >
                                                {civilStatusChartData.map((item, index) => (
                                                    <Cell
                                                        key={item.value}
                                                        fill={
                                                            chartColors[
                                                                index % chartColors.length
                                                            ]
                                                        }
                                                    />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>

                        </PageCard>

                        {/* -------------------------------------------------- */}
                        {/* Blood Type */}
                        {/* -------------------------------------------------- */}

                        <PageCard
                            title="Blood Type Distribution"
                            headerAction={
                                <PrintReportButton
                                    category="blood-type"
                                    title="Blood Type Distribution"
                                />
                            }
                        >

                            <div className="h-[380px]">
                                {bloodTypeChartData.length === 0 ? (
                                    <div className="flex h-full items-center justify-center">
                                        <p className="text-sm text-slate-500">
                                            No blood type data available.
                                        </p>
                                    </div>
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={bloodTypeChartData}
                                            layout="vertical"
                                            margin={{
                                                top: 10,
                                                right: 20,
                                                left: 20,
                                                bottom: 10,
                                            }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />

                                            <XAxis
                                                type="number"
                                                allowDecimals={false}
                                            />

                                            <YAxis
                                                type="category"
                                                dataKey="label"
                                                width={80}
                                                tick={{ fontSize: 12 }}
                                            />

                                            <Tooltip
                                                formatter={(value) => [
                                                    value,
                                                    "Residents",
                                                ]}
                                            />

                                            <Bar
                                                dataKey="total"
                                                name="Residents"
                                                radius={[0, 4, 4, 0]}
                                                onClick={(item) => {
                                                    const payload = getChartPayload(item);

                                                    openResidentList({
                                                        blood_type: payload?.value,
                                                    });
                                                }}
                                                cursor={
                                                    canViewResidentBreakdown
                                                        ? "pointer"
                                                        : "default"
                                                }
                                            >
                                                {bloodTypeChartData.map((item, index) => (
                                                    <Cell
                                                        key={item.value}
                                                        fill={
                                                            chartColors[
                                                                index % chartColors.length
                                                            ]
                                                        }
                                                    />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>

                        </PageCard>

                    </div>

                    {/* ====================================================== */}
                    {/* Voter Information & Government Assistance */}
                    {/* ====================================================== */}

                    <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">

                        {/* -------------------------------------------------- */}
                        {/* Voter Information */}
                        {/* -------------------------------------------------- */}

                        <PageCard
                            title="Voter Information"
                            headerAction={
                                <PrintReportButton
                                    category="voter"
                                    title="Voter Information"
                                />
                            }
                        >

                            <div className="h-[380px]">
                                {voterInformationChartData.length === 0 ? (
                                    <div className="flex h-full items-center justify-center">
                                        <p className="text-sm text-slate-500">
                                            No voter information available.
                                        </p>
                                    </div>
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={voterInformationChartData}
                                                dataKey="total"
                                                nameKey="label"
                                                cx="50%"
                                                cy="45%"
                                                outerRadius={105}
                                                innerRadius={55}
                                                paddingAngle={2}
                                            >
                                                {voterInformationChartData.map((item, index) => (
                                                    <Cell
                                                        key={item.key}
                                                        fill={
                                                            chartColors[
                                                                index % chartColors.length
                                                            ]
                                                        }
                                                        cursor={
                                                            canViewResidentBreakdown
                                                                ? "pointer"
                                                                : "default"
                                                        }
                                                        onClick={() =>
                                                            openResidentList({
                                                                voter_category: item.key,
                                                            })
                                                        }
                                                    />
                                                ))}
                                            </Pie>

                                            <Tooltip
                                                formatter={(value) => [
                                                    value,
                                                    "Residents",
                                                ]}
                                            />

                                            <Legend
                                                verticalAlign="bottom"
                                                height={55}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                )}
                            </div>

                        </PageCard>

                        {/* -------------------------------------------------- */}
                        {/* Government Assistance */}
                        {/* -------------------------------------------------- */}

                        <PageCard
                            title="Government Assistance"
                            headerAction={
                                <PrintReportButton
                                    category="assistance"
                                    title="Government Assistance"
                                />
                            }
                        >

                            <div className="h-[380px]">
                                {governmentAssistanceChartData.length === 0 ? (
                                    <div className="flex h-full items-center justify-center">
                                        <p className="text-sm text-slate-500">
                                            No government assistance data available.
                                        </p>
                                    </div>
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={governmentAssistanceChartData}
                                            layout="vertical"
                                            margin={{
                                                top: 10,
                                                right: 20,
                                                left: 20,
                                                bottom: 10,
                                            }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />

                                            <XAxis
                                                type="number"
                                                allowDecimals={false}
                                            />

                                            <YAxis
                                                type="category"
                                                dataKey="label"
                                                width={100}
                                                tick={{ fontSize: 12 }}
                                            />

                                            <Tooltip
                                                formatter={(value) => [
                                                    value,
                                                    "Residents",
                                                ]}
                                            />

                                            <Bar
                                                dataKey="total"
                                                name="Residents"
                                                radius={[0, 4, 4, 0]}
                                                onClick={(item) => {
                                                    const payload = getChartPayload(item);

                                                    openResidentList({
                                                        govt_asst_progam: payload?.value,
                                                    });
                                                }}
                                                cursor={
                                                    canViewResidentBreakdown
                                                        ? "pointer"
                                                        : "default"
                                                }
                                            >
                                                {governmentAssistanceChartData.map(
                                                    (item, index) => (
                                                        <Cell
                                                            key={item.value}
                                                            fill={
                                                                chartColors[
                                                                    index % chartColors.length
                                                                ]
                                                            }
                                                        />
                                                    )
                                                )}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>

                        </PageCard>

                    </div>

                    {/* ====================================================== */}
                    {/* Ethnicity */}
                    {/* ====================================================== */}

                    <PageCard
                        title="Ethnicity Distribution"
                        headerAction={
                            <PrintReportButton
                                category="ethnicity"
                                title="Ethnicity Distribution"
                            />
                        }
                        className="mt-6"
                    >
                        {ethnicities.length === 0 ? (
                            <div className="flex h-40 items-center justify-center">
                                <p className="text-sm text-slate-500">
                                    No ethnicity data available.
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="divide-y divide-slate-100">
                                    {(showAllEthnicities
                                        ? ethnicities
                                        : ethnicities.slice(0, 10)
                                    ).map((item) => (
                                        <div
                                            key={item.id}
                                            className="
                                                flex
                                                items-center
                                                justify-between
                                                gap-4
                                                py-3
                                            "
                                        >
                                            <span className="text-sm text-slate-700">
                                                {item.name}
                                            </span>

                                            <span
                                                className="
                                                    shrink-0
                                                    rounded-full
                                                    bg-slate-100
                                                    px-3
                                                    py-1
                                                    text-sm
                                                    font-semibold
                                                    text-slate-700
                                                "
                                            >
                                                {item.total}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {ethnicities.length > 10 && (
                                    <div className="mt-4 border-t border-slate-100 pt-4 text-center">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowAllEthnicities(
                                                    (current) => !current
                                                )
                                            }
                                            className="
                                                text-sm
                                                font-medium
                                                text-green-600
                                                transition
                                                hover:text-green-700
                                            "
                                        >
                                            {showAllEthnicities
                                                ? "Show Top 10"
                                                : `View All (${ethnicities.length})`}
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </PageCard>

                </div>
            </div>

        </PageContainer>

    );
}