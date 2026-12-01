
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    BellIcon,
    CurrencyDollarIcon,
    DocumentTextIcon,
    XCircleIcon,
} from "@heroicons/react/24/outline";

import notificationService from "../../services/notificationService";

function getNotificationIcon(notification) {
    const event = notification.data?.event;

    switch (event) {
        case "payment_received":
            return CurrencyDollarIcon;

        case "approved_awaiting_payment":
        case "approved_awaiting_signature":
        case "ready_for_release":
        case "released":
            return DocumentTextIcon;

        case "rejected":
            return XCircleIcon;

        default:
            return BellIcon;
    }
}

function formatNotificationDate(date) {
    if (!date) return "";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "";

    return value.toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

export default function NotificationDropdown({
    onUnreadCountChange,
    onClose,
}) {
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [meta, setMeta] = useState(null);

    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [markingAll, setMarkingAll] = useState(false);
    const [error, setError] = useState("");

    const fetchNotifications = async (page = 1) => {
        try {
            if (page === 1) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }

            setError("");

            const response = await notificationService.index({
                page,
                per_page: 8,
            });

            const data = response.data?.data ?? [];
            const pagination = response.data?.meta ?? {};

            if (page === 1) {
                setNotifications(data);
            } else {
                setNotifications(previous => [
                    ...previous,
                    ...data,
                ]);
            }

            setMeta(pagination);

        } catch (error) {
            console.error(
                "Failed to fetch notifications:",
                error
            );

            setError(
                "Unable to load notifications. Please try again."
            );
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleMarkAsRead = async (notification) => {
        if (notification.is_read) {
            return true;
        }

        try {
            await notificationService.markAsRead(
                notification.id
            );

            setNotifications(previous =>
                previous.map(item =>
                    item.id === notification.id
                        ? {
                            ...item,
                            is_read: true,
                            read_at: new Date().toISOString(),
                        }
                        : item
                )
            );

            onUnreadCountChange?.();

            return true;

        } catch (error) {
            console.error(
                "Failed to mark notification as read:",
                error
            );

            return false;
        }
    };

    const handleNotificationClick = async (notification) => {
        const success = await handleMarkAsRead(notification);

        if (!success) return;

        const actionUrl = notification.data?.action_url;

        onClose?.();

        if (actionUrl) {
            navigate(actionUrl);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            setMarkingAll(true);

            await notificationService.markAllAsRead();

            setNotifications(previous =>
                previous.map(item => ({
                    ...item,
                    is_read: true,
                    read_at: item.read_at ?? new Date().toISOString(),
                }))
            );

            onUnreadCountChange?.();

        } catch (error) {
            console.error(
                "Failed to mark all notifications as read:",
                error
            );
        } finally {
            setMarkingAll(false);
        }
    };

    const handleLoadMore = () => {
        if (
            meta &&
            meta.current_page < meta.last_page &&
            !loadingMore
        ) {
            fetchNotifications(meta.current_page + 1);
        }
    };

    return (
        <div
            className="
                absolute
                right-0
                mt-2
                w-[calc(100vw-2rem)]
                max-w-96
                overflow-hidden
                rounded-xl
                border
                border-slate-200
                bg-white
                shadow-xl
                z-50
            "
        >

            {/* Header */}
            <div className="flex items-center justify-between border-b px-4 py-3">

                <div>
                    <h3 className="font-semibold text-slate-800">
                        Notifications
                    </h3>

                    <p className="text-xs text-slate-500">
                        Your latest updates
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    disabled={
                        markingAll ||
                        !notifications.some(item => !item.is_read)
                    }
                    className="
                        text-xs
                        font-medium
                        text-green-700
                        hover:text-green-800
                        disabled:cursor-not-allowed
                        disabled:opacity-40
                    "
                >
                    {markingAll
                        ? "Marking..."
                        : "Mark all as read"}
                </button>

            </div>

            {/* Notification list */}
            <div className="max-h-96 overflow-y-auto">

                {loading ? (
                    <div className="px-4 py-10 text-center text-sm text-slate-500">
                        Loading notifications...
                    </div>
                ) : error ? (
                    <div className="px-4 py-8 text-center">

                        <p className="text-sm text-red-600">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() => fetchNotifications()}
                            className="mt-3 text-sm font-medium text-green-700"
                        >
                            Try again
                        </button>

                    </div>
                ) : notifications.length === 0 ? (
                    <div className="px-4 py-10 text-center">

                        <BellIcon className="mx-auto h-8 w-8 text-slate-300" />

                        <p className="mt-2 text-sm font-medium text-slate-600">
                            No notifications yet
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            We'll let you know when something happens.
                        </p>

                    </div>
                ) : (
                    notifications.map(notification => {
                        const Icon = getNotificationIcon(notification);

                        return (
                            <button
                                key={notification.id}
                                type="button"
                                onClick={() =>
                                    handleNotificationClick(notification)
                                }
                                className={`
                                    flex
                                    w-full
                                    gap-3
                                    border-b
                                    px-4
                                    py-3
                                    text-left
                                    transition
                                    hover:bg-slate-50
                                    ${
                                        !notification.is_read
                                            ? "bg-green-50/60"
                                            : "bg-white"
                                    }
                                `}
                            >

                                <div className="mt-1 shrink-0">

                                    <Icon
                                        className={`
                                            h-5
                                            w-5
                                            ${
                                                notification.is_read
                                                    ? "text-slate-400"
                                                    : "text-green-700"
                                            }
                                        `}
                                    />

                                </div>

                                <div className="min-w-0 flex-1">

                                    <div className="flex items-start justify-between gap-2">

                                        <p
                                            className={`
                                                text-sm
                                                ${
                                                    notification.is_read
                                                        ? "font-medium text-slate-700"
                                                        : "font-semibold text-slate-900"
                                                }
                                            `}
                                        >
                                            {notification.data?.title ?? "Notification"}
                                        </p>

                                        {!notification.is_read && (
                                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-green-600" />
                                        )}

                                    </div>

                                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                        {notification.data?.message ?? ""}
                                    </p>

                                    <p className="mt-2 text-[11px] text-slate-400">
                                        {formatNotificationDate(
                                            notification.created_at
                                        )}
                                    </p>

                                </div>

                            </button>
                        );
                    })
                )}

                {/* Load more */}
                {!loading &&
                    !error &&
                    meta &&
                    meta.current_page < meta.last_page && (
                        <button
                            type="button"
                            onClick={handleLoadMore}
                            disabled={loadingMore}
                            className="
                                w-full
                                px-4
                                py-3
                                text-sm
                                font-medium
                                text-green-700
                                hover:bg-slate-50
                                disabled:opacity-50
                            "
                        >
                            {loadingMore
                                ? "Loading..."
                                : "Load more notifications"}
                        </button>
                    )}

            </div>

        </div>
    );
}
