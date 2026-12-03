import { useEffect } from "react";
import { createPortal } from "react-dom";

const sizes = {
    sm: "max-w-md",
    md: "max-w-2xl",
    lg: "max-w-4xl",
    xl: "max-w-6xl",
    full: "max-w-[95vw]",
};

let activeModalCount = 0;
let previousBodyOverflow = "";

export default function Modal({
    open,
    onClose,
    children,
    size = "md",
    loading = false,
    closeOnEscape = true,
    closeOnBackdrop = true,
}) {
    // Handle body scroll locking only when the modal opens or closes.
    useEffect(() => {
        if (!open) return;

        // Save the original overflow only when the first modal opens.
        if (activeModalCount === 0) {
            previousBodyOverflow = document.body.style.overflow;
        }

        activeModalCount++;

        document.body.style.overflow = "hidden";

        return () => {
            activeModalCount = Math.max(0, activeModalCount - 1);

            // Restore scrolling only after the last modal closes.
            if (activeModalCount === 0) {
                document.body.style.overflow = previousBodyOverflow;
            }
        };
    }, [open]);

    // Handle Escape key independently of scroll locking.
    useEffect(() => {
        if (!open) return;

        function handleKeyDown(e) {
            if (
                e.key === "Escape" &&
                closeOnEscape &&
                !loading
            ) {
                onClose?.();
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open, loading, closeOnEscape, onClose]);

    if (!open) {
        return null;
    }

    return createPortal(
        <div
            className="
                fixed
                inset-0
                z-[9000]
                flex
                items-center
                justify-center
                p-6
            "
        >
            <div
                onClick={() => {
                    if (closeOnBackdrop && !loading) {
                        onClose?.();
                    }
                }}
                className="
                    absolute
                    inset-0
                    bg-black/50
                    backdrop-blur-sm
                "
            />

            <div
                className={`
                    relative
                    w-full
                    ${sizes[size]}
                    overflow-hidden
                    rounded-xl
                    bg-white
                    shadow-2xl
                `}
                onClick={(e) => e.stopPropagation()}
            >
                {children}
            </div>
        </div>,
        document.body
    );
}
