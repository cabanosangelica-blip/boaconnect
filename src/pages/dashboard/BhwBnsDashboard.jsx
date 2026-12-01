import { useNavigate } from "react-router-dom";

import {
    UserCircleIcon,
    UserGroupIcon,
} from "@heroicons/react/24/outline";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";
import PageCard from "../../components/common/PageCard";
import DashboardCard from "../../components/common/DashboardCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";

import useDashboard from "../../hooks/useDashboard";

function DistributionChart({ items = [], emptyMessage }) {
    const maximum = Math.max(
        ...items.map((item) => Number(item.total)),
        1
    );

    if (items.length === 0 || items.every((item) => Number(item.total) === 0)) {
        return (
            <div className="py-8 text-center text-sm text-slate-500">
                {emptyMessage}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {items.map((item) => {
                const total = Number(item.total);
                const width = `${(total / maximum) * 100}%`;

                return (
                    <div
                        key={item.key}
                        className="flex items-center gap-3"
                    >
                        <div
                            className="w-40 shrink-0 truncate text-sm text-slate-600"
                            title={item.label}
                        >
                            {item.label}
                        </div>

                        <div className="flex-1">
                            <div className="h-7 overflow-hidden rounded-md bg-slate-100">
                                <div
                                    className="
                                        flex
                                        h-full
                                        items-center
                                        rounded-md
                                        bg-blue-500
                                        px-2
                                        text-xs
                                        font-semibold
                                        text-white
                                        transition-all
                                    "
                                    style={{
                                        width: total > 0 ? width : "0%",
                                    }}
                                >
                                    {total > 0 && total}
                                </div>
                            </div>
                        </div>

                        <div className="w-10 text-right text-sm font-semibold text-slate-700">
                            {total}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default function BhwBnsDashboard() {
    const navigate = useNavigate();

    const {
        data,
        isLoading,
        isError,
        error,
    } = useDashboard();

    const residents = data?.residents ?? {};

    const prenatalCount =
        residents.prenatal_monitoring ?? 0;

    const childNutritionCount =
        residents.child_nutrition_monitoring ?? 0;

    const prenatalAgeGroups =
        residents.prenatal_age_groups ?? [];

    const childBirthweightGroups =
        residents.child_birthweight_groups ?? [];

    const currentYear = new Date().getFullYear();

    if (isLoading && !data) {
        return (
            <PageContainer>
                <PageHeader />

                <PageCard>
                    <div className="flex flex-col items-center justify-center py-12">
                        <LoadingSpinner
                            size="md"
                            text="Loading monitoring dashboard..."
                        />
                    </div>
                </PageCard>
            </PageContainer>
        );
    }

    if (isError) {
        return (
            <PageContainer>
                <PageHeader />

                <PageCard>
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
                        <div className="font-semibold">
                            Unable to load dashboard.
                        </div>

                        <div className="mt-1 text-sm">
                            {error?.response?.data?.message ??
                                "Something went wrong while loading the dashboard."}
                        </div>
                    </div>
                </PageCard>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader />

            <PageCard title="Health and Nutrition Monitoring">
                <p className="mb-5 text-sm text-slate-500">
                    Monitoring overview for {currentYear}.
                    Select a section below to manage its records.
                </p>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                    <DashboardCard
                        variant="stat-box"
                        title="Prenatal Monitoring"
                        value={prenatalCount}
                        description="Registered pregnant residents for the current year"
                        icon={UserCircleIcon}
                        color="cyan"
                        onClick={() =>
                            navigate("/prenatal-monitoring")
                        }
                    />

                    <DashboardCard
                        variant="stat-box"
                        title="Child Nutrition Monitoring"
                        value={childNutritionCount}
                        description="Children with monitoring records for the current year"
                        icon={UserGroupIcon}
                        color="green"
                        onClick={() =>
                            navigate("/child-nutrition-monitoring")
                        }
                    />

                </div>
            </PageCard>

            {/* Monitoring Distributions */}
            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">

                <PageCard title="Prenatal Maternal Age Distribution">
                    <p className="mb-5 text-sm text-slate-500">
                        Age of mothers at the time of prenatal registration.
                    </p>

                    <DistributionChart
                        items={prenatalAgeGroups}
                        emptyMessage="No prenatal age distribution data available."
                    />

                </PageCard>

                <PageCard title="Child Birthweight Distribution">
                    <p className="mb-5 text-sm text-slate-500">
                        Birthweight classification based on recorded birthweight in kilograms.
                    </p>

                    <DistributionChart
                        items={childBirthweightGroups}
                        emptyMessage="No child birthweight data available."
                    />

                </PageCard>

            </div>
        </PageContainer>
    );
}
