import ResidentContactUpdateRequestListPage from "../../pages/residents/ResidentContactUpdateRequestListPage";

import { ClipboardDocumentCheckIcon } from "@heroicons/react/24/outline";

export default {
    id: "resident-contact-update-requests",

    type: "page",

    path: "/resident-contact-update-requests",

    component: ResidentContactUpdateRequestListPage,

    layout: "app",

    navigation: {
        title: "Contact Correction Requests",
        icon: ClipboardDocumentCheckIcon,
        show: true,

        roles: [
            "Secretary",
        ],
    },

    meta: {
        title: "Contact Correction Requests",
        subtitle: "Review and manage residents' requests to correct their email addresses or mobile numbers.",
    },
};
