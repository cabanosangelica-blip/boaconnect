import useAuth from "../../hooks/useAuth";

import GeneralDashboard from "./GeneralDashboard";
import TreasurerDashboard from "./TreasurerDashboard";
import BhwBnsDashboard from "./BhwBnsDashboard";

export default function DashboardPage() {
    const { user } = useAuth();

    const role = user?.roles?.[0] ?? null;

    switch (role) {
        case "Treasurer":
            return <TreasurerDashboard />;

        case "BHW_BNS":
            return <BhwBnsDashboard />;

        default:
            return <GeneralDashboard />;
    }
}
