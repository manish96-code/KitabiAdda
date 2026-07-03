import React, { useState, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import useNotifications from '../hooks/useNotifications';

export default function NotificationDropdown({ 
    align = 'right', 
    badgeColor = 'bg-rose-600',
    mobile = false,
    buttonClassName = "relative p-1.5 rounded text-secondary transition-colors duration-150 hover:bg-slate-100 hover:text-foreground cursor-pointer focus:outline-none"
}) {
    const [isOpen, setIsOpen] = useState(false);
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const dropdownRef = useRef(null);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleNotificationClick = (notif) => {
        if (!notif.read) markAsRead(notif.id);
        setIsOpen(false);
        
        if (notif.order_id) {
            const path = window.location.pathname;
            if (path.startsWith('/admin')) {
                if (notif.type === 'return_request') {
                    router.visit('/admin/returns');
                } else {
                    router.visit(`/admin/orders/${notif.order_id}`);
                }
            } else if (path.startsWith('/seller')) {
                router.visit(`/seller/orders`);
            } else {
                router.visit(route('customer.orders.show', notif.order_id));
            }
        } else if (notif.contact_message_id || notif.type === 'contact_message') {
            router.visit('/admin/messages');
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`${buttonClassName} ${isOpen ? 'bg-slate-100 text-foreground' : ''}`}
                aria-label="Notifications"
            >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                    <span className={`absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full ${badgeColor} text-[8px] font-bold text-white ring-2 ring-white animate-bounce`}>
                        {unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown Panel */}
            {isOpen && (
                <div className={`fixed inset-x-4 top-16 md:absolute md:inset-x-auto md:top-full ${align === 'right' ? 'md:right-0' : 'md:left-0'} md:mt-2 w-auto md:w-80 rounded-md border border-slate-200 bg-white z-50 overflow-hidden animate-fade-in`}>
                    <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-100">
                        <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                            Notifications
                            {unreadCount > 0 && (
                                <span className="bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded text-[9px] font-bold">
                                    {unreadCount} New
                                </span>
                            )}
                        </span>
                        {unreadCount > 0 && (
                            <button 
                                onClick={markAllAsRead}
                                className="text-[10px] text-primary hover:opacity-90 font-semibold"
                            >
                                Mark all read
                            </button>
                        )}
                    </div>
                    <div className={`${mobile ? 'max-h-60' : 'max-h-72'} overflow-y-auto divide-y divide-slate-100`}>
                        {notifications.length > 0 ? (
                            notifications.map((notif) => (
                                <div 
                                    key={notif.id}
                                    onClick={() => handleNotificationClick(notif)}
                                    className={`p-3.5 hover:bg-slate-50/80 transition-colors flex flex-col gap-1 cursor-pointer text-left ${
                                        !notif.read ? 'bg-primary/5 border-l-2 border-primary' : ''
                                    }`}
                                >
                                    <p className="text-[11px] text-slate-700 leading-normal font-medium">
                                        {notif.message}
                                    </p>
                                    <div className="flex items-center justify-between mt-1">
                                        <span className="text-[9px] text-slate-400 font-medium">
                                            {notif.time || 'Just now'}
                                        </span>
                                        {!notif.read && (
                                            <span className="text-[8px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-semibold">
                                                NEW
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-6 text-center text-[11px] text-slate-400">
                                No notifications yet
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
