import DocumentPhotoVerificationPage from "../../pages/verification/DocumentPhotoVerificationPage";

export default {

    id: "document-photo-verification",

    type: "page",

    path: "/verify/document-photo",

    component: DocumentPhotoVerificationPage,

    layout: "auth",

    navigation: {

        show: false,

    },

    meta: {

        title: "Verify Document from Photograph",

    },

};