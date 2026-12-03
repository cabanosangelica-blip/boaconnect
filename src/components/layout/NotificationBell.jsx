import {
    useState,
    useRef,
    useEffect,
    useCallback,
} from "react";

import {
    BellIcon,
} from "@heroicons/react/24/outline";

import notificationService from "../../services/notificationService";
import NotificationDropdown from "./NotificationDropdown";

export default function NotificationBell() {
    const [open, setOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const ref = useRef(null);

    const fetchUnreadCount = useCallback(async () => {
        try {
            const response = await notificationService.unreadCount();

            setUnreadCount(
                response.data?.data?.count ?? 0
            );
        } catch (error) {
            console.error(
                "Failed to fetch unread notifications:",
                error
            );
        }
    }, []);

    // Initial fetch and automatic unread-count updates.
    useEffect(() => {
        fetchUnreadCount();

        const interval = window.setInterval(() => {
            fetchUnreadCount();
        }, 30000);

        // Refresh when the user returns to the browser.
        function handleFocus() {
            fetchUnreadCount();
        }

        function handleVisibilityChange() {
            if (document.visibilityState === "visible") {
                fetchUnreadCount();
            }
        }

        window.addEventListener("focus", handleFocus);

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        return () => {
            window.clearInterval(interval);

            window.removeEventListener(
                "focus",
                handleFocus
            );

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );
        };
    }, [fetchUnreadCount]);

    // Close dropdown when clicking outside.
    useEffect(() => {
        function handleClick(e) {
            if (!ref.current?.contains(e.target)) {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClick);

        return () => {
            document.removeEventListener("mousedown", handleClick);
        };
    }, []);

    return (
        <div ref={ref} className="relative">

            <button
                type="button"
                onClick={() => {
                    setOpen(!open);

                    if (!open) {
                        fetchUnreadCount();
                    }
                }}
                className="
                    relative
                    rounded-full
                    p-2
                    hover:bg-slate-100
                "
                aria-label="Notifications"
                aria-expanded={open}
            >
                <BellIcon className="h-6 w-6" />

                {unreadCount > 0 && (
                    <span
                        className="
                            absolute
                            -right-0.5
                            -top-0.5
                            flex
                            h-5
                            min-w-5
                            items-center
                            justify-center
                            rounded-full
                            bg-red-500
                            px-1
                            text-[10px]
                            font-semibold
                            text-white
                        "
                    >
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <NotificationDropdown
                    onUnreadCountChange={fetchUnreadCount}
                    onClose={() => setOpen(false)}
                />
            )}

        </div>
    );
}
