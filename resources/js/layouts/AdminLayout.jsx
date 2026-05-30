import React, { useState, useEffect, useRef } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import useNotifications from '../hooks/useNotifications';
import { 
    LayoutDashboard, 
    Users, 
    BookOpen, 
    Layers, 
    UserCheck, 
    ShoppingBag, 
    Settings, 
    Menu, 
    X, 
    ChevronDown, 
    Bell, 
    LogOut, 
    Shield, 
    Search,
    HelpCircle,
    User,
    ExternalLink,
    Activity,
    Ticket,
    Bike
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function AdminLayout({ children }) {
    const { auth, appName = 'KitabiAdda' } = usePage().props;
    const user = auth?.user;

    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const { url = '/admin/dashboard' } = usePage();

    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const profileRef = useRef(null);
    const notificationsRef = useRef(null);

    // --- Close dropdowns on clicking outside ---
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileDropdownOpen(false);
            }
            if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
                setIsNotificationsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // --- Sidebar navigation list ---
    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, href: route('admin.dashboard'), pattern: /^\/admin\/dashboard/ },
        { name: 'Sellers', icon: Users, href: route('admin.sellers'), pattern: /^\/admin\/sellers/ },
        { name: 'Riders', icon: Bike, href: route('admin.riders'), pattern: /^\/admin\/riders/ },
        { name: 'Books Catalog', icon: BookOpen, href: route('admin.books'), pattern: /^\/admin\/books/ },
        { name: 'Categories', icon: Layers, href: route('admin.categories.index'), pattern: /^\/admin\/categories/ },
        { name: 'Coupons', icon: Ticket, href: route('admin.coupons.index'), pattern: /^\/admin\/coupons/ },
        { name: 'Customers', icon: UserCheck, href: route('admin.customers'), pattern: /^\/admin\/customers/ },
        { name: 'Orders & Sales', icon: ShoppingBag, href: route('admin.orders'), pattern: /^\/admin\/orders/ },
        { name: 'System Settings', icon: Settings, href: route('admin.settings'), pattern: /^\/admin\/settings/ },
    ];

    const isActive = (item) => {
        return item.pattern.test(url);
    };


    // --- Global search mock handler ---
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            toast.success(`Searching dashboard for: "${searchQuery}"`);
            setSearchQuery('');
        }
    };

    // --- Handle logout action ---
    const handleLogout = () => {
        toast.promise(
            new Promise((resolve, reject) => {
                router.post('/seller/logout', {}, {
                    onSuccess: () => resolve(),
                    onError: () => reject()
                });
            }),
            {
                loading: 'Logging out...',
                success: 'Logged out successfully!',
                error: 'Could not log out. Please try again.'
            }
        );
    };

    return (
        <div className="min-h-screen bg-slate-50/50 flex">
            {/* react-hot-toast notification panel */}
            <Toaster position="top-right" reverseOrder={false} />

            {/* ─── SIDEBAR: DESKTOP (PERSISTENT) ─── */}
            <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:fixed lg:inset-y-0 lg:z-40 bg-slate-900 border-r border-slate-800 text-slate-300">
                {/* Brand Header */}
                <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800/80 bg-slate-950/40">
                    <div className="rounded bg-gradient-to-tr from-indigo-500 to-indigo-600 p-2 text-white shadow-md shadow-indigo-500/10">
                        <Shield className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-bold tracking-tight text-white text-base">
                            Kitabi<span className="text-indigo-400">Adda</span>
                        </span>
                        <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
                            Admin Portal
                        </span>
                    </div>
                </div>

                {/* Sidebar Navigation */}
                <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                    <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Navigation
                    </p>
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item);
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-200 group ${
                                    active 
                                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15 font-semibold' 
                                        : 'hover:bg-slate-800/50 hover:text-white text-slate-400'
                                }`}
                            >
                                <Icon className={`h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-105 ${
                                    active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                                }`} />
                                <span>{item.name}</span>
                                {active && (
                                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Sidebar Footer */}
                <div className="p-4 border-t border-slate-800 bg-slate-950/40 space-y-3">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                        <Activity className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
                        <span>System status:</span>
                        <span className="text-emerald-400 font-semibold">Online</span>
                    </div>
                    <div className="text-[10px] text-slate-600 flex justify-between">
                        <span>v1.2.0</span>
                        <span>© {new Date().getFullYear()} KitabiAdda</span>
                    </div>
                </div>
            </aside>

            {/* ─── SIDEBAR: MOBILE DRAWER (SLIDE-OUT) ─── */}
            {isMobileSidebarOpen && (
                <div className="relative z-50 lg:hidden" role="dialog" aria-modal="true">
                    {/* Backdrop click to close */}
                    <div 
                        className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity duration-300"
                        onClick={() => setIsMobileSidebarOpen(false)}
                    />

                    <div className="fixed inset-y-0 left-0 flex w-full max-w-xs transition-transform duration-300 transform translate-x-0">
                        <div className="relative flex w-full max-w-xs flex-1 flex-col bg-slate-900 pt-5 pb-4 text-slate-300">
                            {/* Close Button */}
                            <div className="absolute top-3 right-3">
                                <button
                                    onClick={() => setIsMobileSidebarOpen(false)}
                                    className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 hover:bg-slate-800 hover:text-white focus:outline-none transition-colors"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* Brand Header */}
                            <div className="flex items-center gap-3 px-6 pb-6 border-b border-slate-800/80">
                                <div className="rounded bg-gradient-to-tr from-indigo-500 to-indigo-600 p-2 text-white shadow-md">
                                    <Shield className="h-5 w-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-bold tracking-tight text-white text-base">
                                        Kitabi<span className="text-indigo-400">Adda</span>
                                    </span>
                                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
                                        Admin Portal
                                    </span>
                                </div>
                            </div>

                            {/* Navigation */}
                            <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
                                <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                                    Navigation
                                </p>
                                {menuItems.map((item) => {
                                    const Icon = item.icon;
                                    const active = isActive(item);
                                    return (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            onClick={() => setIsMobileSidebarOpen(false)}
                                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-150 group ${
                                                active 
                                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15' 
                                                    : 'hover:bg-slate-800/50 hover:text-white text-slate-400'
                                            }`}
                                        >
                                            <Icon className={`h-4.5 w-4.5 ${
                                                active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                                            }`} />
                                            <span>{item.name}</span>
                                        </Link>
                                    );
                                })}
                            </nav>

                            {/* Mobile Footer */}
                            <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-[10px] text-slate-600 flex justify-between">
                                <span>v1.2.0</span>
                                <span>© {new Date().getFullYear()} KitabiAdda</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── MAIN CONTENT CONTAINER ─── */}
            <div className="flex-1 flex flex-col lg:pl-68 min-w-0">
                {/* ─── STICKY HEADER ─── */}
                <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between px-4 sm:px-6 lg:px-8 shadow-sm">
                    {/* Left: Mobile Toggle & Brand Logo for Mobile */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsMobileSidebarOpen(true)}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden transition-colors focus:outline-none"
                            aria-label="Open sidebar"
                        >
                            <Menu className="h-5.5 w-5.5" />
                        </button>
                        
                        <div className="flex flex-col">
                            <h1 className="text-sm font-semibold text-slate-800 tracking-tight flex items-center gap-1.5">
                                Welcome, <span className="text-indigo-600 font-bold">{user?.name || 'Administrator'}</span> 👋
                            </h1>
                            <p className="text-[10px] text-slate-400 hidden sm:block">
                                Manage and monitor your online bookstore operations.
                            </p>
                        </div>
                    </div>

                    {/* Middle: Sleek Global Search Mock */}
                    <form onSubmit={handleSearchSubmit} className="relative max-w-xs flex-1 hidden md:block mx-8">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                            <Search className="h-3.5 w-3.5" />
                        </div>
                        <input
                            type="text"
                            placeholder="Global system search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-1.5 pr-8 pl-9 text-xs text-slate-700 transition-all duration-200 focus:border-indigo-500 focus:bg-white focus:outline-none"
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-2.5">
                            <kbd className="pointer-events-none hidden sm:inline-block rounded border border-slate-200 bg-white px-1.5 text-[8px] font-medium text-slate-400">
                                ⌘K
                            </kbd>
                        </div>
                    </form>

                    {/* Right: Actions (Notifications, Profile) */}
                    <div className="flex items-center gap-3.5">
                        
                        {/* 🔔 Notifications Dropdown */}
                        <div className="relative" ref={notificationsRef}>
                            <button
                                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                                className={`relative p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors focus:outline-none ${
                                    isNotificationsOpen ? 'bg-slate-100 text-slate-800' : ''
                                }`}
                                aria-label="Notifications"
                            >
                                <Bell className="h-4.5 w-4.5" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[8px] font-bold text-white ring-2 ring-white animate-bounce">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            {/* Notifications Dropdown Card */}
                            {isNotificationsOpen && (
                                <div className="absolute right-0 mt-2.5 w-80 rounded-xl border border-slate-200 bg-white shadow-xl ring-1 ring-black/5 z-50 overflow-hidden animate-fade-in">
                                    <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-100">
                                        <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                                            Notifications
                                            {unreadCount > 0 && (
                                                <span className="bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded-full text-[9px] font-bold">
                                                    {unreadCount} New
                                                </span>
                                            )}
                                        </span>
                                        {unreadCount > 0 && (
                                            <button 
                                                onClick={markAllAsRead}
                                                className="text-[10px] text-indigo-600 hover:text-indigo-800 font-semibold"
                                            >
                                                Mark all read
                                            </button>
                                        )}
                                    </div>
                                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                                        {notifications.length > 0 ? (
                                            notifications.map((notif) => (
                                                <div 
                                                    key={notif.id}
                                                    onClick={() => !notif.read && markAsRead(notif.id)}
                                                    className={`p-3.5 hover:bg-slate-50/80 transition-colors flex flex-col gap-1 cursor-pointer ${
                                                        !notif.read ? 'bg-indigo-50/40 border-l-2 border-indigo-500' : ''
                                                    }`}
                                                >
                                                    <p className="text-[11px] text-slate-700 leading-normal">
                                                        {notif.message}
                                                    </p>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[9px] text-slate-400 font-medium">
                                                            {notif.time}
                                                        </span>
                                                        {!notif.read && (
                                                            <span className="text-[8px] bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded-full font-semibold">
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

                        {/* Split line */}
                        <div className="h-6 w-px bg-slate-200" />

                        {/* 👤 Admin Profile User Dropdown */}
                        <div className="relative" ref={profileRef}>
                            <button
                                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                                className="flex items-center gap-2 group p-1 rounded-lg hover:bg-slate-50 transition-colors focus:outline-none"
                            >
                                <div className="relative h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm ring-1 ring-slate-100 group-hover:ring-indigo-100 transition-all duration-200">
                                    {user?.name ? user.name.substring(0, 2).toUpperCase() : 'AD'}
                                    <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                                </div>
                                <div className="text-left hidden sm:block">
                                    <p className="text-xs font-semibold text-slate-700 leading-tight">
                                        {user?.name || 'Admin User'}
                                    </p>
                                    <p className="text-[9px] text-slate-400 font-medium leading-none">
                                        {user?.role || 'Administrator'}
                                    </p>
                                </div>
                                <ChevronDown className="h-3.5 w-3.5 text-slate-400 group-hover:text-slate-600 transition-colors" />
                            </button>

                            {/* Dropdown Card */}
                            {isProfileDropdownOpen && (
                                <div className="absolute right-0 mt-2.5 w-56 rounded-xl border border-slate-200 bg-white shadow-xl ring-1 ring-black/5 z-50 overflow-hidden animate-fade-in">
                                    {/* User Details */}
                                    <div className="px-4 py-3 bg-slate-50/50 border-b border-slate-100">
                                        <p className="text-xs font-semibold text-slate-800 leading-tight">
                                            {user?.name || 'Admin User'}
                                        </p>
                                        <p className="text-[10px] text-slate-400 truncate mt-0.5">
                                            {user?.email || 'admin@kitabiadda.com'}
                                        </p>
                                    </div>

                                    {/* Menu List */}
                                    <div className="p-1">
                                        <Link
                                            href="/"
                                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                                        >
                                            <ExternalLink className="h-4 w-4 text-slate-400" />
                                            <span>Visit Bookstore</span>
                                        </Link>
                                        <Link
                                            href="/admin/settings"
                                            onClick={() => setIsProfileDropdownOpen(false)}
                                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                                        >
                                            <Settings className="h-4 w-4 text-slate-400" />
                                            <span>My Settings</span>
                                        </Link>
                                    </div>

                                    {/* Logout Area */}
                                    <div className="p-1 border-t border-slate-100">
                                        <button
                                            onClick={() => {
                                                setIsProfileDropdownOpen(false);
                                                handleLogout();
                                            }}
                                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-rose-600 hover:bg-rose-50 transition-colors font-medium text-left"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            <span>Sign Out</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>
                </header>

                {/* ─── MAIN CONTENT VIEWPORT ─── */}
                <main className="flex-grow p-4 sm:p-6 lg:p-8 overflow-y-auto">
                    {/* Inner Content card with soft shadow */}
                    <div className="mx-auto max-w-7xl">
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 lg:p-8 shadow-sm min-h-[500px]">
                            {children}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

