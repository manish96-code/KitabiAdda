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
                // New notification aaya! Add to top of list
                const newNotif = {
                    id: notification.id,
                    type: notification.type || 'general',
                    message: notification.message || '',
                    order_id: notification.order_id || null,
                    order_number: notification.order_number || null,
                    total: notification.total || null,
                    customer_name: notification.customer_name || null,
                    items_count: notification.items_count || null,
                    read: false,
                    time: 'Just now',
                    created_at: new Date().toISOString(),
                };

                setNotifications(prev => [newNotif, ...prev]);
                setUnreadCount(prev => prev + 1);

                // Show toast notification
                toast.success(notification.message || 'New notification received!', {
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
