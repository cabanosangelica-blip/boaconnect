import { useEffect, useState } from "react";
import { PhotoIcon } from "@heroicons/react/24/outline";

import announcementService from "../../services/announcementService";

export default function AnnouncementImage({ id, title }) {
    const [imageUrl, setImageUrl] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let objectUrl = null;
        let cancelled = false;

        async function loadImage() {
            try {
                const response = await announcementService.image(id);

                objectUrl = URL.createObjectURL(response.data);

                if (!cancelled) {
                    setImageUrl(objectUrl);
                }
            } catch (error) {
                console.error(
                    `Unable to load announcement image ${id}:`,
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
        <div className="w-full overflow-hidden rounded-lg bg-gray-50">
            {imageUrl ? (
                <img
                    src={imageUrl}
                    alt={title}
                    className="h-auto max-h-[420px] w-full object-contain"
                />
            ) : (
                <div className="flex h-48 items-center justify-center">
                    <PhotoIcon
                        className={`h-10 w-10 ${
                            loading
                                ? "animate-pulse text-gray-300"
                                : "text-gray-400"
                        }`}
                    />
                </div>
            )}
        </div>
    );
}
