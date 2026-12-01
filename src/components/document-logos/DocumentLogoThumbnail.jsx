import { useEffect, useState } from "react";
import { PhotoIcon } from "@heroicons/react/24/outline";

import documentLogoService from "../../services/documentLogoService";

export default function DocumentLogoThumbnail({ id, name }) {
    const [imageUrl, setImageUrl] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let objectUrl = null;
        let cancelled = false;

        async function loadImage() {
            try {
                const response = await documentLogoService.image(id);

                objectUrl = URL.createObjectURL(response.data);

                if (!cancelled) {
                    setImageUrl(objectUrl);
                }
            } catch (error) {
                console.error(
                    `Unable to load document logo ${id}:`,
                    error
                );
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadImage();

        return () => {
            cancelled = true;

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [id]);

    return (
        <div className="flex h-14 w-20 items-center justify-center overflow-hidden rounded-md border border-gray-200 bg-gray-50">
            {imageUrl ? (
                <img
                    src={imageUrl}
                    alt={name}
                    className="h-full w-full object-contain p-1"
                />
            ) : (
                <PhotoIcon
                    className={`h-6 w-6 ${
                        loading
                            ? "animate-pulse text-gray-300"
                            : "text-gray-400"
                    }`}
                />
            )}
        </div>
    );
}
