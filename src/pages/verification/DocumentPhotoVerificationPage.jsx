import {
    useRef,
    useState,
} from "react";

import {
    BrowserQRCodeReader,
} from "@zxing/browser";

import {
    ArrowLeftIcon,
    PhotoIcon,
    QrCodeIcon,
    ExclamationTriangleIcon,
    CheckCircleIcon,
} from "@heroicons/react/24/outline";

import {
    useNavigate,
} from "react-router-dom";

export default function DocumentPhotoVerificationPage() {

    const navigate = useNavigate();

    const fileInputRef = useRef(null);

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    function handleImageChange(event) {

        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        setError(null);
        setImage(null);
        setPreview(null);

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image file.");
            event.target.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError("The photograph must not exceed 10 MB.");
            event.target.value = "";
            return;
        }

        const imageUrl = URL.createObjectURL(file);

        setImage(file);
        setPreview(imageUrl);
    }

    async function handleVerification() {

        if (!image || !preview) {
            setError("Please select a photograph first.");
            return;
        }

        setLoading(true);
        setError(null);

        try {

            const reader = new BrowserQRCodeReader();

            const result = await reader.decodeFromImageUrl(
                preview
            );

            const decodedText = result.getText();

            const uuid = extractVerificationUuid(
                decodedText
            );

            if (!uuid) {
                throw new Error(
                    "The QR code does not contain a valid BOAConnect document verification link."
                );
            }

            navigate(`/verify/document/${uuid}`);

        } catch (error) {

            console.error(
                "Document QR Decoding Error:",
                error
            );

            setError(
                error.message?.includes("valid BOAConnect")
                    ? error.message
                    : "Unable to read a QR code from this photograph. Please try another image with a clearly visible QR code."
            );

        } finally {

            setLoading(false);

        }
    }

    function handleRemoveImage() {

        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setImage(null);
        setPreview(null);
        setError(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <main className="
            min-h-screen
            bg-slate-100
            px-4
            py-10
        ">
            <div className="
                mx-auto
                w-full
                max-w-lg
            ">

                <div className="mb-6 text-center">

                    <h1 className="
                        text-2xl
                        font-bold
                        text-green-700
                    ">
                        BOAConnect
                    </h1>

                    <p className="
                        mt-1
                        text-sm
                        text-slate-500
                    ">
                        Photograph-Based Document Verification
                    </p>

                </div>

                <div className="
                    rounded-2xl
                    bg-white
                    p-6
                    shadow
                ">

                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="
                            mb-5
                            inline-flex
                            items-center
                            gap-2
                            text-sm
                            font-medium
                            text-slate-500
                            hover:text-green-700
                        "
                    >
                        <ArrowLeftIcon className="h-4 w-4" />
                        Back
                    </button>

                    <div className="text-center">

                        <div className="
                            mx-auto
                            flex
                            h-14
                            w-14
                            items-center
                            justify-center
                            rounded-xl
                            bg-green-100
                            text-green-700
                        ">
                            <QrCodeIcon className="h-7 w-7" />
                        </div>

                        <h2 className="
                            mt-4
                            text-lg
                            font-semibold
                            text-slate-800
                        ">
                            Verify Using a Photograph
                        </h2>

                        <p className="
                            mt-2
                            text-sm
                            leading-6
                            text-slate-500
                        ">
                            Upload a photograph of the document
                            presented to you. Make sure its QR
                            code is clearly visible.
                        </p>

                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleImageChange}
                        className="hidden"
                    />

                    {!preview ? (

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="
                                mt-7
                                flex
                                w-full
                                flex-col
                                items-center
                                justify-center
                                rounded-xl
                                border-2
                                border-dashed
                                border-slate-300
                                bg-slate-50
                                px-5
                                py-12
                                text-center
                                transition
                                hover:border-green-400
                                hover:bg-green-50
                            "
                        >

                            <PhotoIcon className="
                                h-10
                                w-10
                                text-slate-400
                            " />

                            <span className="
                                mt-3
                                text-sm
                                font-semibold
                                text-slate-700
                            ">
                                Select Document Photograph
                            </span>

                            <span className="
                                mt-1
                                text-xs
                                text-slate-400
                            ">
                                JPG, PNG, or other supported image formats
                            </span>

                            <span className="
                                mt-2
                                text-xs
                                text-slate-400
                            ">
                                Maximum file size: 10 MB
                            </span>

                        </button>

                    ) : (

                        <div className="mt-7">

                            <div className="
                                overflow-hidden
                                rounded-xl
                                border
                                border-slate-200
                                bg-slate-50
                            ">

                                <img
                                    src={preview}
                                    alt="Selected document photograph"
                                    className="
                                        max-h-96
                                        w-full
                                        object-contain
                                    "
                                />

                            </div>

                            <p className="
                                mt-2
                                truncate
                                text-xs
                                text-slate-500
                            ">
                                {image?.name}
                            </p>

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="
                                    mt-3
                                    text-sm
                                    font-medium
                                    text-green-700
                                    hover:text-green-800
                                "
                            >
                                Choose Another Photograph
                            </button>

                        </div>

                    )}

                    {error && (

                        <div className="
                            mt-5
                            flex
                            items-start
                            gap-3
                            rounded-lg
                            border
                            border-red-200
                            bg-red-50
                            p-4
                        ">

                            <ExclamationTriangleIcon className="
                                h-5
                                w-5
                                shrink-0
                                text-red-600
                            " />

                            <p className="
                                text-sm
                                leading-5
                                text-red-700
                            ">
                                {error}
                            </p>

                        </div>

                    )}

                    {preview && (

                        <button
                            type="button"
                            disabled={loading}
                            onClick={handleVerification}
                            className="
                                mt-6
                                flex
                                w-full
                                items-center
                                justify-center
                                gap-2
                                rounded-lg
                                bg-green-700
                                px-4
                                py-3
                                text-sm
                                font-semibold
                                text-white
                                transition
                                hover:bg-green-800
                                disabled:cursor-not-allowed
                                disabled:opacity-60
                            "
                        >

                            <QrCodeIcon className="h-5 w-5" />

                            {loading
                                ? "Reading QR Code..."
                                : "Read QR Code and Verify"
                            }

                        </button>

                    )}

                    {preview && !loading && (

                        <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="
                                mt-3
                                w-full
                                text-sm
                                font-medium
                                text-slate-500
                                hover:text-red-600
                            "
                        >
                            Remove Photograph
                        </button>

                    )}

                    <div className="
                        mt-6
                        rounded-lg
                        bg-amber-50
                        p-4
                    ">

                        <div className="flex items-start gap-2">

                            <ExclamationTriangleIcon className="
                                h-5
                                w-5
                                shrink-0
                                text-amber-600
                            " />

                            <p className="
                                text-xs
                                leading-5
                                text-amber-800
                            ">
                                Reading the QR code retrieves the
                                official issuance record. It does
                                not establish whether the photograph
                                or presented document has been altered.
                                A separate document comparison is
                                needed for that assessment.
                            </p>

                        </div>

                    </div>

                </div>

                <p className="
                    mt-6
                    text-center
                    text-xs
                    text-slate-400
                ">
                    BOAConnect Public Document Verification
                </p>

            </div>
        </main>
    );
}

function extractVerificationUuid(value) {

    try {

        const decodedUrl = new URL(value);

        const currentOrigin = window.location.origin;

        if (decodedUrl.origin !== currentOrigin) {
            return null;
        }

        if (decodedUrl.search || decodedUrl.hash) {
            return null;
        }

        const match = decodedUrl.pathname.match(
            /^\/verify\/document\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/?$/i
        );

        return match ? match[1] : null;

    } catch {

        return null;

    }
}
