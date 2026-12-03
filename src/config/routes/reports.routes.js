import {
    FolderIcon,
    ChartPieIcon,
    DocumentChartBarIcon,
    UserGroupIcon,
} from "@heroicons/react/24/outline";

import DemographicPage from "../../pages/reports/DemographicPage";
import DemographicResidentListPage from "../../pages/reports/DemographicResidentListPage";
import ChildNutritionMonitoringReportPage from "../../pages/reports/ChildNutritionMonitoringReportPage";
import ReportSubmissionsPage from "../../pages/reports/ReportSubmissionsPage";
import ReportSubmissionDetailsPage from "../../pages/reports/ReportSubmissionDetailsPage";

import { permission } from "../permission";

export default {

    id: "reports",
    type: "group",
    navigation: {
        title: "Reports",
        icon: FolderIcon,
        show: true,

        roles: [
            "Super Administrator",
            "Administrator",
            "Chairperson",
            "Secretary",
            "Staff",
            "BHW_BNS",
        ],
    },

    children: [

        {
            id: "demographics",
            type: "page",
            path: "/demographics",
            component: DemographicPage,
            layout: "app",
            navigation: {
                title: "Demographics",
                icon: ChartPieIcon,
                show: true,

                roles: [
                    "Super Administrator",
                    "Administrator",
                    "Chairperson",
                    "Secretary",
                    "Staff",
                ],
            },
            meta: {
                title: "Demographics",
                breadcrumb: [
                    {
                        label: "Report",
                        to: null,
                    },
                    {
                        label: "Demographics",
                        to: "/demographics",
                    },
                ],
            },

        },

        {
            id: "demographic-residents",
            type: "page",
            path: "/demographics/demographic-residents",
            component: DemographicResidentListPage,
            layout: "app",
            navigation: {
                title: "Resident Records",
                icon: UserGroupIcon,
                show: false,
            },
            meta: {
                title: "Resident Records",
                breadcrumb: [
                    {
                        label: "Report",
                        to: null,
                    },
                    {
                        label: "Demographics",
                        to: "/demographics",
                    },
                    {
                        label: "Resident Records",
                        to: "/demographic-residents",
                    },
                ],
            },
        },

        {
            id: "report-submissions",
            type: "page",
            path: "/report-submissions",
            component: ReportSubmissionsPage,
            layout: "app",
            navigation: {
                title: "Report Submissions",
                icon: DocumentChartBarIcon,
                show: true,

                roles: [
                    "Super Administrator",
                    "Administrator",
                    "Secretary",
                    "Treasurer",
                ],
            },
            meta: {
                title: "Report Submissions",
                breadcrumb: [
                    {
                        label: "Reports",
                        to: null,
                    },
                    {
                        label: "Report Submissions",
                        to: "/report-submissions",
                    },
                ],
            },

        },

        {
            id: "report-submission-details",
            type: "page",
            path: "/report-submissions/:id",
            component: ReportSubmissionDetailsPage,
            layout: "app",
            navigation: {
                title: "Report Submission Details",
                icon: DocumentChartBarIcon,
                show: false,

                roles: [
                    "Super Administrator",
                    "Administrator",
                    "Secretary",
                    "Treasurer",
                ],
            },
            meta: {
                title: "Report Submission Details",
                breadcrumb: [
                    {
                        label: "Reports",
                        to: null,
                    },
                    {
                        label: "Report Submission",
                        to: "/report-submissions",
                    },
                    {
                        label: "Details",
                        to: null,
                    },
                ],
            },

        },

        {
            id: "child-nutrition-monitoring-report",
            type: "page",
            path: "/child-nutrition-monitoring-report",
            component: ChildNutritionMonitoringReportPage,
            layout: "app",
            // permission: permission("child_nutrition_monitoring", "view"),
            navigation: {
                title: "Child Nutrition Monitoring",
                icon: DocumentChartBarIcon,
                show: true,

                roles: [
                    // "Chairperson",
                    // "Secretary",
                    // "Staff",
                    "BHW_BNS",
                ],
            },
            meta: {
                title: "Child Nutrition Monitoring Report",
                breadcrumb: [
                    { label: "Report", to: null },
                    {
                        label: "Child Nutrition Monitoring",
                        to: "/child-nutrition-monitoring-report",
                    },
                ],
            },
        },
    ],

}