import { useNavigate } from "react-router-dom";

import {
    BanknotesIcon,
    CalendarDaysIcon,
    CalendarIcon,
    CheckCircleIcon,
    ClockIcon,
    XCircleIcon,
    ArrowRightIcon,
} from "@heroicons/react/24/outline";

import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/layout/PageHeader";
import PageCard from "../../components/common/PageCard";
import DashboardCard from "../../components/common/DashboardCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";

import usePaymentCollectionSummary from "../../hooks/usePaymentCollectionSummary";

export default function TreasurerDashboard() {
    const navigate = useNavigate();

    const {
        summary,
        loading,
    } = usePaymentCollectionSummary();

    const formatCurrency = (amount) =>
        `₱${Number(amount ?? 0).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    if (loading && Object.keys(summary).length === 0) {
        return (
            <PageContainer>
                <PageHeader />

                <PageCard>
                    <div className="flex flex-col items-center justify-center py-12">
                        <LoadingSpinner
                            size="md"
                            text="Loading payment dashboard..."
                        />
                    </div>
                </PageCard>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader />

            {/* Collection Overview */}
            <PageCard
                title="Collection Overview"
                loading={loading}
            >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    <DashboardCard
                        variant="stat-box"
                        title="Total Collected"
                        value={formatCurrency(summary.total_collected)}
                        icon={BanknotesIcon}
                        color="green"
                    />

                    <DashboardCard
                        variant="stat-box"
                        title="Today's Collection"
                        value={formatCurrency(summary.today_collected)}
                        icon={CalendarDaysIcon}
                        color="blue"
                    />

                    <DashboardCard
                        variant="stat-box"
                        title="This Month's Collection"
                        value={formatCurrency(summary.month_collected)}
                        icon={CalendarIcon}
                        color="cyan"
                    />

                    <DashboardCard
                        variant="stat-box"
                        title="Paid Transactions"
                        value={summary.paid_transactions ?? 0}
                        icon={CheckCircleIcon}
                        color="green"
                    />

                </div>
            </PageCard>

            {/* Transaction Overview */}
            <PageCard
                title="Transaction Overview"
                className="mt-6"
                loading={loading}
            >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    <DashboardCard
                        variant="info-box"
                        title="Total Transactions"
                        value={summary.total_transactions ?? 0}
                        icon={BanknotesIcon}
                        color="blue"
                    />

                    <DashboardCard
                        variant="info-box"
                        title="Pending"
                        value={summary.pending_transactions ?? 0}
                        icon={ClockIcon}
                        color="yellow"
                    />

                    <DashboardCard
                        variant="info-box"
                        title="Failed"
                        value={summary.failed_transactions ?? 0}
                        icon={XCircleIcon}
                        color="red"
                    />

                    <DashboardCard
                        variant="info-box"
                        title="Cancelled"
                        value={summary.cancelled_transactions ?? 0}
                        icon={XCircleIcon}
                        color="gray"
                    />

                </div>
            </PageCard>

            {/* Payment Collections Navigation */}
            <PageCard
                title="Payment Collections"
                className="mt-6"
            >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                        <h3 className="font-semibold text-slate-800">
                            Manage Payment Collections
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            View payment records, monitor collection
                            transactions, and inspect payment details.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/payment-collections")}
                        className="
                            inline-flex
                            items-center
                            justify-center
                            gap-2
                            rounded-lg
                            bg-blue-600
                            px-5
                            py-2.5
                            text-sm
                            font-medium
                            text-white
                            transition
                            hover:bg-blue-700
                        "
                    >
                        View Payment Collections
                        <ArrowRightIcon className="h-4 w-4" />
                    </button>

                </div>
            </PageCard>

        </PageContainer>
    );
}
