import React, { useState, useEffect, useRef } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import usePageLoading from '../hooks/usePageLoading';
import FullPageLoader from '../components/FullPageLoader';
import {
    LayoutDashboard,
    Bike,
    Package,
    Wallet,
    Settings,
    Menu,
    X,
    ChevronDown,
    Bell,
    LogOut,
    Search,
    ExternalLink,
    Activity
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
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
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

    const profileRef = useRef(null);

    // Close dropdowns on clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // --- Sidebar navigation list ---
    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, href: route('rider.dashboard'), pattern: /^\/rider\/dashboard/ },
        { name: 'Ride History', icon: Package, href: route('rider.history'), pattern: /^\/rider\/history/ },
    ];

    const isActive = (item) => {
        return item.pattern.test(url);
    };

    // --- Global search mock handler ---
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            toast.success(`Searching rider panel for: "${searchQuery}"`);
            setSearchQuery('');
        }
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

            {/* ─── SIDEBAR: DESKTOP (PERSISTENT) ─── */}
            <aside className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:z-40 bg-slate-900 border-r border-slate-800 text-slate-300 transition-all duration-300 ease-in-out overflow-hidden ${isSidebarCollapsed ? 'lg:w-20' : 'lg:w-68'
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
                                className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none cursor-pointer"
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

                            {/* Mobile Footer */}
                            <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-[10px] text-slate-600 flex justify-between">
                                <span>Portal v1.0</span>
                                <span>© {new Date().getFullYear()} KitabiAdda</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── MAIN CONTENT CONTAINER ─── */}
            <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-68'
                }`}>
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
                                Welcome, <span className="text-primary font-bold">{user?.name || 'Rider Partner'}</span> 🏍️
                            </h1>
                            <p className="text-[10px] text-slate-400 hidden sm:block">
                                Manage your deliveries, earnings and profile.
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
                            placeholder="Search deliveries..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-1.5 pr-8 pl-9 text-xs text-slate-700 transition-all duration-200 focus:border-primary focus:bg-white focus:outline-none"
                        />
                    </form>

                    {/* Right: Actions (Profile) */}
                    <div className="flex items-center gap-3.5">

                        {/* Online/Offline Toggle */}
                        <button
                            onClick={handleToggleOnline}
                            disabled={togglingOnline}
                            className={`relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all duration-300 cursor-pointer ${
                                isOnline
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-150'
                            } ${togglingOnline ? 'opacity-60 pointer-events-none' : ''}`}
                            title={isOnline ? 'Go Offline' : 'Go Online'}
                        >
                            <span className={`h-2 w-2 rounded-full shrink-0 transition-colors duration-300 ${
                                isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                            }`} />
                            {isOnline ? 'Online' : 'Offline'}
                        </button>

                        {/* Split line */}
                        <div className="h-6 w-px bg-slate-200" />

                        {/* 👤 Rider Profile User Dropdown */}
                        <div className="relative" ref={profileRef}>
                            <button
                                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                                className="flex items-center gap-2 group p-1 rounded-lg hover:bg-slate-50 transition-colors focus:outline-none"
                            >
                                <div className="relative h-8 w-8 rounded-full bg-gradient-to-tr from-primary to-primary/80 text-white flex items-center justify-center font-bold text-xs shadow-sm ring-1 ring-slate-100 group-hover:ring-primary/20 transition-all duration-200">
                                    {user?.name ? user.name.substring(0, 2).toUpperCase() : 'RI'}
                                    <span className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white transition-colors duration-300 ${isOnline ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                </div>
                                <div className="text-left hidden sm:block">
                                    <p className="text-xs font-semibold text-slate-700 leading-tight">
                                        {user?.name || 'Rider Partner'}
                                    </p>
                                    <p className="text-[9px] text-slate-450 font-medium leading-none mt-0.5">
                                        Delivery Partner
                                    </p>
                                </div>
                                <ChevronDown className="h-3.5 w-3.5 text-slate-400 group-hover:text-slate-600 transition-colors" />
                            </button>

                            {/* Dropdown Card */}
                            {isProfileDropdownOpen && (
                                <div className="absolute right-0 mt-2.5 w-56 rounded-xl border border-slate-200 bg-white shadow-xl ring-1 ring-black/5 z-50 overflow-hidden animate-fade-in animate-duration-150">
                                    {/* User Details */}
                                    <div className="px-4 py-3 bg-slate-50/50 border-b border-slate-100">
                                        <p className="text-xs font-semibold text-slate-800 leading-tight">
                                            {user?.name || 'Rider Partner'}
                                        </p>
                                        <p className="text-[10px] text-slate-400 truncate mt-0.5">
                                            {user?.email || 'rider@kitabiadda.com'}
                                        </p>
                                    </div>

                                    {/* Menu List */}
                                    <div className="p-1">
                                        <Link
                                            href={route('home')}
                                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                                        >
                                            <ExternalLink className="h-4 w-4 text-slate-400" />
                                            <span>Visit Bookstore</span>
                                        </Link>
                                        <Link
                                            href={route('rider.dashboard')}
                                            onClick={() => setIsProfileDropdownOpen(false)}
                                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                                        >
                                            <Settings className="h-4 w-4 text-slate-400" />
                                            <span>Profile</span>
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
                <main className={`flex-grow p-4 sm:p-6 lg:p-8 relative ${loading ? 'overflow-hidden h-[calc(100vh-4rem)]' : 'overflow-y-auto'}`}>
                    {loading && <FullPageLoader />}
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
