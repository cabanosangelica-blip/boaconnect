import AnnouncementsPage from "../../pages/announcements/AnnouncementsPage";
import AnnouncementDetailsPage from "../../pages/announcements/AnnouncementDetailsPage";

import { MegaphoneIcon } from "@heroicons/react/24/outline";

import { permission } from "../permission";

export default {
    id: "announcements",
    type: "page",
    path: "/announcements",
    component: AnnouncementsPage,
    layout: "app",

    permission: permission("announcements", "view"),

    navigation: {
        title: "Announcements",
        icon: MegaphoneIcon,
        show: true,
        roles: [
            "Super Administrator",
            "Administrator",
            "Chairperson",
            "Secretary",
        ],
    },

    children: [
        {
            id: "announcement-details",

            type: "page",

            path: "/announcements/:id",

            component: AnnouncementDetailsPage,

            layout: "app",

            permission: permission("announcements", "view"),

            navigation: {
                show: false,
            },

            meta: {
                title: "Announcement Details",

                breadcrumb: [
                    {
                        label: "Announcements",
                        to: "/announcements",
                    },
                    {
                        label: "Announcement Details",
                        to: null,
                    },
                ],
            },
        },
    ],

    meta: {
        title: "Announcements",
    },
};
