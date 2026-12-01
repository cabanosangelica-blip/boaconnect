import SettingsPage from "../../pages/settings/SettingsPage";

import { permission } from "../permission";

export default {
    id: "settings",

    type: "page",

    path: "/settings",

    component: SettingsPage,
    
    layout: "app",

    // permission: permission("profile", "view"),

    navigation: {
        show: false,
    },

    meta: {
        title: "Settings",
    },
}