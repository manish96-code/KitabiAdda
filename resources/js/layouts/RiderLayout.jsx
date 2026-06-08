import React, { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import usePageLoading from '../hooks/usePageLoading';
import FullPageLoader from '../components/FullPageLoader';
import {
    LayoutDashboard,
    Bike,
    Package,
    User,
    Menu,
    X,
    LogOut
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

const GoSidebarCollapse = ({ className = "h-4 w-4" }) => (
    <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <rect x="1.5" y="1.5" width="13" height="13" rx="1.5" />
        <line x1="5.5" y1="1.5" x2="5.5" y2="14.5" />
        <path d="M11.5 5.5L9.5 8L11.5 10.5" />
    </svg>
);

const GoSidebarExpand = ({ className = "h-4 w-4" }) => (
    <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <rect x="1.5" y="1.5" width="13" height="13" rx="1.5" />
        <line x1="5.5" y1="1.5" x2="5.5" y2="14.5" />
        <path d="M9.5 5.5L11.5 8L9.5 10.5" />
    </svg>
);

export default function RiderLayout({ children }) {
    const { auth, appName = 'KitabiAdda', flash } = usePage().props;
    const user = auth?.user;
    const rider = auth?.rider;
    const isOnline = rider?.is_online ?? false;
    const loading = usePageLoading();

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success, {
                duration: 4000,
                style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', fontSize: '13px' }
            });
        }
        if (flash?.error) {
            toast.error(flash.error, {
                duration: 4000,
                style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', fontSize: '13px' }
            });
        }
    }, [flash]);

    const [togglingOnline, setTogglingOnline] = useState(false);

    const handleToggleOnline = () => {
        router.post(route('rider.toggleOnline'), {}, {
            preserveScroll: true,
            onStart: () => setTogglingOnline(true),
            onFinish: () => setTogglingOnline(false),
        });
    };

    const { url = '/rider/dashboard' } = usePage();

    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('rider_sidebar_collapsed') === 'true';
        }
        return false;
    });

    const toggleSidebarCollapse = () => {
        setIsSidebarCollapsed(prev => {
            const next = !prev;
            localStorage.setItem('rider_sidebar_collapsed', String(next));
            return next;
        });
    };

    // --- Sidebar navigation list ---
    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, href: route('rider.dashboard'), pattern: /^\/rider\/dashboard/ },
        { name: 'Ride History', icon: Package, href: route('rider.history'), pattern: /^\/rider\/history/ },
        { name: 'My Profile', icon: User, href: route('rider.profile'), pattern: /^\/rider\/profile/ },
    ];

    const isActive = (item) => {
        return item.pattern.test(url);
    };



    // --- Handle logout action ---
    const handleLogout = () => {
        toast.promise(
            new Promise((resolve, reject) => {
                router.post(route('rider.logout'), {}, {
                    onSuccess: () => resolve(),
                    onError: () => reject()
                });
            }),
            {
                loading: 'Signing out...',
                success: 'Signed out successfully!',
                error: 'Could not sign out. Please try again.'
            }
        );
    };

    return (
        <div className="theme-rider min-h-screen bg-slate-50/50 flex">
            {/* react-hot-toast notification panel */}
            <Toaster 
                position="top-right" 
                reverseOrder={false} 
                toastOptions={{
                    style: {
                        borderRadius: '12px',
                        background: '#1e293b',
                        color: '#f1f5f9',
                        fontSize: '13px',
                        padding: '12px 16px',
                    },
                }}
            />

            <aside className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 md:z-40 bg-slate-900 border-r border-slate-800 text-slate-300 transition-all duration-300 ease-in-out overflow-hidden ${isSidebarCollapsed ? 'md:w-20' : 'md:w-68'
                }`}>
                {/* Brand Header */}
                <div className={`h-16 flex items-center ${isSidebarCollapsed ? 'justify-center px-4' : 'justify-between px-6'} border-b border-slate-800/80 bg-slate-950/40 shrink-0 transition-all duration-300`}>
                    {isSidebarCollapsed ? (
                        <button
                            onClick={toggleSidebarCollapse}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none cursor-pointer flex items-center justify-center"
                            title="Expand Sidebar"
                        >
                            <GoSidebarExpand className="h-5 w-5" />
                        </button>
                    ) : (
                        <>
                            <div className="flex items-center gap-3">
                                <div className="rounded bg-gradient-to-tr from-primary to-primary/80 p-2 text-white shadow-md shadow-primary/10 shrink-0">
                                    <Bike className="h-5 w-5" />
                                </div>
                                <div className="flex flex-col animate-fade-in whitespace-nowrap">
                                    <span className="font-bold tracking-tight text-white text-base">
                                        Kitabi<span className="text-primary">Adda</span>
                                    </span>
                                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
                                        Rider Hub
                                    </span>
                                </div>
                            </div>

                            {/* Collapse Button inside brand header */}
                            <button
                                onClick={toggleSidebarCollapse}
                                className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none cursor-pointer"
                                title="Collapse Sidebar"
                            >
                                <GoSidebarCollapse className="h-4.5 w-4.5" />
                            </button>
                        </>
                    )}
                </div>

                {/* Sidebar Navigation */}
                <nav className={`flex-1 space-y-1.5 ${isSidebarCollapsed ? 'px-3' : 'px-4'} py-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent`}>
                    {!isSidebarCollapsed && (
                        <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                            Rider Menu
                        </p>
                    )}
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item);
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                title={isSidebarCollapsed ? item.name : undefined}
                                className={`flex items-center ${isSidebarCollapsed ? 'justify-center py-2.5 px-0' : 'gap-3 px-3 py-2.5'} rounded-lg text-xs font-medium transition-all duration-200 group ${active
                                        ? 'bg-primary text-white shadow-md shadow-primary/15 font-semibold'
                                        : 'hover:bg-slate-800/50 hover:text-white text-slate-400'
                                    }`}
                            >
                                <Icon className={`h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                                    }`} />
                                {!isSidebarCollapsed && (
                                    <>
                                        <span className="whitespace-nowrap">{item.name}</span>
                                        {active && (
                                            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                                        )}
                                    </>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Logout Button */}
                <div className={`px-4 py-2 border-t border-slate-800 bg-slate-900 shrink-0 ${isSidebarCollapsed ? 'px-3' : 'px-4'}`}>
                    <button
                        onClick={handleLogout}
                        title={isSidebarCollapsed ? "Sign Out" : undefined}
                        className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center py-2.5' : 'gap-3 px-3 py-2.5'} rounded-lg text-xs font-medium text-rose-400 hover:text-white hover:bg-rose-950/30 border border-transparent hover:border-rose-900/50 transition-all duration-200 cursor-pointer`}
                    >
                        <LogOut className="h-4.5 w-4.5 shrink-0" />
                        {!isSidebarCollapsed && <span className="whitespace-nowrap">Sign Out</span>}
                    </button>
                </div>
            </aside>

            {/* ─── SIDEBAR: MOBILE DRAWER (SLIDE-OUT) ─── */}
            {isMobileSidebarOpen && (
                <div className="relative z-50 md:hidden" role="dialog" aria-modal="true">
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
                                <div className="rounded bg-gradient-to-tr from-primary to-primary/80 p-2 text-white shadow-md shadow-primary/10">
                                    <Bike className="h-5 w-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-bold tracking-tight text-white text-base">
                                        Kitabi<span className="text-primary">Adda</span>
                                    </span>
                                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
                                        Rider Hub
                                    </span>
                                </div>
                            </div>

                            {/* Navigation */}
                            <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
                                <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                                    Rider Menu
                                </p>
                                {menuItems.map((item) => {
                                    const Icon = item.icon;
                                    const active = isActive(item);
                                    return (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            onClick={() => setIsMobileSidebarOpen(false)}
                                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-150 group ${active
                                                    ? 'bg-primary text-white shadow-md shadow-primary/15'
                                                    : 'hover:bg-slate-800/50 hover:text-white text-slate-400'
                                                }`}
                                        >
                                            <Icon className={`h-4.5 w-4.5 ${active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                                                }`} />
                                            <span>{item.name}</span>
                                        </Link>
                                    );
                                })}
                            </nav>

                            {/* Mobile Logout Button */}
                            <div className="px-4 py-2 border-t border-slate-800 bg-slate-900 shrink-0">
                                <button
                                    onClick={() => {
                                        setIsMobileSidebarOpen(false);
                                        handleLogout();
                                    }}
                                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-rose-400 hover:text-white hover:bg-rose-950/30 border border-transparent hover:border-rose-900/50 transition-all duration-200 cursor-pointer"
                                >
                                    <LogOut className="h-4.5 w-4.5 shrink-0" />
                                    <span className="whitespace-nowrap">Sign Out</span>
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            )}

            {/* ─── MAIN CONTENT CONTAINER ─── */}
            <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${isSidebarCollapsed ? 'md:pl-20' : 'md:pl-68'
                }`}>
                <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between px-4 sm:px-6 md:px-8">
                    {/* Left: Mobile Toggle & Brand Logo for Mobile */}
                    <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                        <button
                            onClick={() => setIsMobileSidebarOpen(true)}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 md:hidden transition-colors focus:outline-none shrink-0"
                            aria-label="Open sidebar"
                        >
                            <Menu className="h-5.5 w-5.5" />
                        </button>

                        <div className="flex flex-col min-w-0">
                            <h1 className="text-xs sm:text-sm font-semibold text-slate-800 tracking-tight whitespace-nowrap flex items-center gap-1">
                                Welcome, <span className="text-primary font-bold truncate max-w-[85px] sm:max-w-none inline-block align-bottom">{user?.name || 'Rider'}</span> 🏍️
                            </h1>
                            <p className="text-[10px] text-slate-400 hidden sm:block">
                                Manage your deliveries, earnings and profile.
                            </p>
                        </div>
                    </div>



                    {/* Right: Actions (Profile) */}
                    <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">

                        {/* Online/Offline Toggle */}
                        <button
                            onClick={handleToggleOnline}
                            disabled={togglingOnline}
                            className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all duration-300 cursor-pointer ${
                                isOnline
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-150'
                            } ${togglingOnline ? 'opacity-60 pointer-events-none' : ''}`}
                            title={isOnline ? 'Go Offline' : 'Go Online'}
                        >
                            <span className={`h-2 w-2 rounded-full shrink-0 transition-colors duration-300 ${
                                isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                            }`} />
                            <span className="text-[9px]">{isOnline ? 'Online' : 'Offline'}</span>
                        </button>

                        {/* Split line */}
                        <div className="h-6 w-px bg-slate-200 hidden xs:block" />

                        {/* 👤 Rider Profile User Info (Clickable Link to Profile) */}
                        <Link 
                            href={route('rider.profile')} 
                            className="flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-all duration-200 cursor-pointer group"
                        >
                            <div className="relative h-8 w-8 rounded-full bg-gradient-to-tr from-primary to-primary/80 text-white flex items-center justify-center font-bold text-xs ring-1 ring-slate-100 group-hover:scale-105 transition-transform duration-200 shrink-0">
                                {user?.name ? user.name.substring(0, 2).toUpperCase() : 'RI'}
                                <span className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white transition-colors duration-300 ${isOnline ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                            </div>
                            <div className="text-left hidden sm:block">
                                <p className="text-xs font-semibold text-slate-700 leading-tight group-hover:text-primary transition-colors duration-150">
                                    {user?.name || 'Rider Partner'}
                                </p>
                                <p className="text-[9px] text-slate-400 font-medium leading-none mt-0.5">
                                    Delivery Partner
                                </p>
                            </div>
                        </Link>

                    </div>
                </header>

                {/* ─── MAIN CONTENT VIEWPORT ─── */}
                <main className={`flex-grow p-4 sm:p-6 md:p-8 pb-20 md:pb-8 relative z-10 ${loading ? 'overflow-hidden h-[calc(100vh-4rem)]' : 'overflow-y-auto'}`}>
                    {loading && <FullPageLoader />}
                    <div className="mx-auto max-w-7xl">
                        {children}
                    </div>
                </main>

                {/* ─── MOBILE BOTTOM NAVIGATION ─── */}
                <nav className="fixed bottom-0 inset-x-0 z-[60] bg-white border-t border-slate-200/80 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] md:hidden flex items-center justify-around px-4 py-2">
                    {/* Dashboard Tab */}
                    <Link
                        href={route('rider.dashboard')}
                        className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg transition-colors ${
                            /^\/rider\/dashboard/.test(url)
                                ? 'text-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <LayoutDashboard className="h-5 w-5" />
                        <span className="text-[9px] tracking-tight">Dashboard</span>
                    </Link>

                    {/* Quick Status Switcher Tab */}
                    <button
                        onClick={handleToggleOnline}
                        disabled={togglingOnline}
                        className={`flex flex-col items-center gap-1 py-0.5 px-3 rounded-lg transition-colors relative cursor-pointer ${
                            togglingOnline ? 'opacity-65' : ''
                        }`}
                    >
                        <div className="relative flex items-center justify-center">
                            <Bike className={`h-5 w-5 ${isOnline ? 'text-emerald-600' : 'text-slate-400'}`} />
                            <span className={`absolute -top-1 -right-1 flex h-2 w-2 rounded-full ${
                                isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                            }`} />
                        </div>
                        <span className={`text-[9px] tracking-tight font-bold ${
                            isOnline ? 'text-emerald-700' : 'text-slate-500'
                        }`}>
                            {isOnline ? 'Online' : 'Offline'}
                        </span>
                    </button>

                    {/* History Tab */}
                    <Link
                        href={route('rider.history')}
                        className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg transition-colors ${
                            /^\/rider\/history/.test(url)
                                ? 'text-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <Package className="h-5 w-5" />
                        <span className="text-[9px] tracking-tight">History</span>
                    </Link>
                </nav>
            </div>
        </div>
    );
}
