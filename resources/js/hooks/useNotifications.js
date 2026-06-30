import { useState, useEffect, useCallback } from 'react';
import { usePage } from '@inertiajs/react';
import toast from 'react-hot-toast';


export default function useNotifications() {
    const { auth } = usePage().props;
    const userId = auth?.user?.id;

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);

    /**
     * Fetch notifications from API
     */
    const fetchNotifications = useCallback(async () => {
        try {
            const response = await fetch('/notifications', {
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (response.ok) {
                const data = await response.json();
                setNotifications(data.notifications);
                setUnreadCount(data.unread_count);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Mark a single notification as read
     */
    const markAsRead = useCallback(async (notificationId) => {
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            
            const response = await fetch(`/notifications/${notificationId}/read`, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken,
                },
            });

            if (response.ok) {
                const data = await response.json();
                setNotifications(prev =>
                    prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
                );
                setUnreadCount(data.unread_count);
            }
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    }, []);

    /**
     * Mark all notifications as read
     */
    const markAllAsRead = useCallback(async () => {
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

            const response = await fetch('/notifications/read-all', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken,
                },
            });

            if (response.ok) {
                setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                setUnreadCount(0);
                toast.success('All notifications marked as read');
            }
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    }, []);

    /**
     * Initial fetch + WebSocket listener setup
     */
    useEffect(() => {
        if (!userId) return;

        // Fetch existing notifications
        fetchNotifications();

        // Listen for real-time notifications via Echo (Reverb WebSocket)
        const channel = window.Echo?.private(`App.Models.User.${userId}`);

        if (channel) {
            channel.notification((notification) => {
                // New notification aaya! Parse fields correctly from both root and nested data properties
                const messageText = notification.message || notification.data?.message || 'New notification received!';
                const notifType = notification.data?.type || notification.type || 'general';
                const orderId = notification.order_id || notification.data?.order_id || null;
                const contactMessageId = notification.contact_message_id || notification.data?.contact_message_id || null;
                const orderNumber = notification.order_number || notification.data?.order_number || null;
                const totalAmount = notification.total || notification.data?.total || null;
                const customerName = notification.customer_name || notification.data?.customer_name || null;
                const itemsCount = notification.items_count || notification.data?.items_count || null;

                const newNotif = {
                    id: notification.id,
                    type: notifType,
                    message: messageText,
                    order_id: orderId,
                    contact_message_id: contactMessageId,
                    order_number: orderNumber,
                    total: totalAmount,
                    customer_name: customerName,
                    items_count: itemsCount,
                    read: false,
                    time: 'Just now',
                    created_at: new Date().toISOString(),
                };

                setNotifications(prev => [newNotif, ...prev]);
                setUnreadCount(prev => prev + 1);

                // Show toast notification
                toast.success(messageText, {
                    duration: 5000,
                    icon: '🔔',
                    style: {
                        borderRadius: '12px',
                        background: '#1e293b',
                        color: '#f1f5f9',
                        fontSize: '13px',
                        padding: '12px 16px',
                    },
                });
            });
        }

        // Cleanup on unmount
        return () => {
            if (window.Echo) {
                window.Echo.leave(`App.Models.User.${userId}`);
            }
        };
    }, [userId, fetchNotifications]);

    return {
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        refetch: fetchNotifications,
    };
}
