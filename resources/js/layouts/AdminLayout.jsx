import React, { useState, useEffect, useRef } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import NotificationDropdown from '../components/NotificationDropdown';
import usePageLoading from '../hooks/usePageLoading';
import FullPageLoader from '../components/FullPageLoader';
import axios from 'axios';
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
    LogOut, 
    Shield, 
    Search,
    HelpCircle,
    User,
    ExternalLink,
    Activity,
    Ticket,
    Bike,
    Wallet,
    Coins,
    Loader2,
    Command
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

export default function AdminLayout({ children, noCard = true }) {
    const { auth, appName = 'KitabiAdda', flash } = usePage().props;
    const user = auth?.user;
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

    const { url = '/admin/dashboard' } = usePage();

    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('admin_sidebar_collapsed') === 'true';
        }
        return false;
    });

    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchResults, setSearchResults] = useState({
        books: [],
        orders: [],
        users: [],
        riders: [],
        categories: [],
        coupons: []
    });
    const [isSearching, setIsSearching] = useState(false);
    const [activeIdx, setActiveIdx] = useState(0);

    const searchInputRef = useRef(null);
    const modalRef = useRef(null);

    // Flat list of search results for keyboard navigation
    const getFlatResults = () => {
        const flat = [];
        if (!searchResults) return flat;
        const order = ['books', 'orders', 'users', 'riders', 'categories', 'coupons'];
        order.forEach(type => {
            if (searchResults[type] && searchResults[type].length > 0) {
                searchResults[type].forEach(item => {
                    flat.push({ ...item, type });
                });
            }
        });
        return flat;
    };

    const flatResults = getFlatResults();

    // Debounced search query fetching
    useEffect(() => {
        if (!searchQuery || searchQuery.trim().length < 2) {
            setSearchResults({
                books: [],
                orders: [],
                users: [],
                riders: [],
                categories: [],
                coupons: []
            });
            setIsSearching(false);
            setActiveIdx(0);
            return;
        }

        setIsSearching(true);
        const delayDebounceFn = setTimeout(() => {
            axios.get(route('admin.global-search'), { params: { query: searchQuery } })
                .then(res => {
                    setSearchResults(res.data);
                    setActiveIdx(0);
                })
                .catch(err => {
                    console.error("Global search error:", err);
                })
                .finally(() => {
                    setIsSearching(false);
                });
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    // Handle Keyboard Shortcuts
    useEffect(() => {
        const handleGlobalKeyDown = (e) => {
            // Ctrl+K / Cmd+K to toggle/open
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                setIsSearchOpen(prev => !prev);
            }

            // Keyboard navigation when open
            if (isSearchOpen) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    setIsSearchOpen(false);
                } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    if (flatResults.length > 0) {
                        setActiveIdx(prev => (prev + 1) % flatResults.length);
                    }
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    if (flatResults.length > 0) {
                        setActiveIdx(prev => (prev - 1 + flatResults.length) % flatResults.length);
                    }
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    if (flatResults.length > 0 && flatResults[activeIdx]) {
                        const target = flatResults[activeIdx];
                        setIsSearchOpen(false);
                        router.visit(target.url);
                    }
                }
            }
        };

        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, [isSearchOpen, flatResults, activeIdx]);

    // Focus input on search open
    useEffect(() => {
        if (isSearchOpen) {
            setTimeout(() => {
                searchInputRef.current?.focus();
            }, 100);
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
            setSearchQuery('');
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isSearchOpen]);

    const handleBackdropClick = (e) => {
        if (modalRef.current && !modalRef.current.contains(e.target)) {
            setIsSearchOpen(false);
        }
    };

    const toggleSidebarCollapse = () => {
        setIsSidebarCollapsed(prev => {
            const next = !prev;
            localStorage.setItem('admin_sidebar_collapsed', String(next));
            return next;
        });
    };

    const profileRef = useRef(null);

    // --- Close dropdowns on clicking outside ---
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
        { name: 'Dashboard', icon: LayoutDashboard, href: route('admin.dashboard'), pattern: /^\/admin\/dashboard/ },
        { name: 'Sellers', icon: Users, href: route('admin.sellers'), pattern: /^\/admin\/sellers/ },
        { name: 'Riders', icon: Bike, href: route('admin.riders'), pattern: /^\/admin\/riders/ },
        { name: 'Books Catalog', icon: BookOpen, href: route('admin.books'), pattern: /^\/admin\/books/ },
        { name: 'Categories', icon: Layers, href: route('admin.categories.index'), pattern: /^\/admin\/categories/ },
        { name: 'Coupons', icon: Ticket, href: route('admin.coupons.index'), pattern: /^\/admin\/coupons/ },
        { name: 'Customers', icon: UserCheck, href: route('admin.customers'), pattern: /^\/admin\/customers/ },
        { name: 'Orders & Sales', icon: ShoppingBag, href: route('admin.orders'), pattern: /^\/admin\/orders/ },
        { name: 'Income & Revenue', icon: Coins, href: route('admin.income'), pattern: /^\/admin\/income/ },
        { name: 'Payout Requests', icon: Wallet, href: route('admin.payouts.index'), pattern: /^\/admin\/payouts/ },
        { name: 'System Settings', icon: Settings, href: route('admin.settings'), pattern: /^\/admin\/settings/ },
    ];

    const isActive = (item) => {
        return item.pattern.test(url);
    };




    // --- Handle logout action ---
    const handleLogout = () => {
        toast.promise(
            new Promise((resolve, reject) => {
                router.post(route('admin.logout'), {}, {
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
        <div className="theme-admin min-h-screen bg-slate-50/50 flex">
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
            <aside className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:z-40 bg-slate-900 border-r border-slate-800 text-slate-300 transition-all duration-300 ease-in-out overflow-hidden ${
                isSidebarCollapsed ? 'lg:w-20' : 'lg:w-68'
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
                                <div className="rounded bg-gradient-to-tr from-indigo-500 to-indigo-600 p-2 text-white shadow-md shadow-indigo-500/10 shrink-0">
                                    <Shield className="h-5 w-5" />
                                </div>
                                <div className="flex flex-col animate-fade-in whitespace-nowrap">
                                    <span className="font-bold tracking-tight text-white text-base">
                                        {appName === 'KitabiAdda' ? (<>Kitabi<span className="text-indigo-400">Adda</span></>) : appName}
                                    </span>
                                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider capitalize">
                                        Admin Portal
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
                        <p className="px-3 text-[10px] font-bold text-slate-500 capitalize tracking-wider mb-2">
                            Navigation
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
                                className={`flex items-center ${isSidebarCollapsed ? 'justify-center py-2.5 px-0' : 'gap-3 px-3 py-2.5'} rounded-lg text-xs font-medium transition-all duration-200 group ${
                                    active 
                                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15 font-semibold' 
                                        : 'hover:bg-slate-800/50 hover:text-white text-slate-400'
                                }`}
                            >
                                <Icon className={`h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                                    active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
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
                                <div className="rounded bg-gradient-to-tr from-indigo-500 to-indigo-600 p-2 text-white shadow-md">
                                    <Shield className="h-5 w-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-bold tracking-tight text-white text-base">
                                        Kitabi<span className="text-indigo-400">Adda</span>
                                    </span>
                                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider capitalize">
                                        Admin Portal
                                    </span>
                                </div>
                            </div>

                            {/* Navigation */}
                            <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
                                <p className="px-3 text-[10px] font-bold text-slate-500 capitalize tracking-wider mb-2">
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
                                <span>v1.0.0</span>
                                <span>© {new Date().getFullYear()} {appName}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── MAIN CONTENT CONTAINER ─── */}
            <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
                isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-68'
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
                                Welcome, <span className="text-indigo-600 font-bold">{user?.name || 'Administrator'}</span> 👋
                            </h1>
                            <p className="text-[10px] text-slate-400 hidden sm:block">
                                Manage and monitor your online bookstore operations.
                            </p>
                        </div>
                    </div>

                    {/* Middle: Interactive Global Search Input */}
                    <div 
                        onClick={() => setIsSearchOpen(true)} 
                        className="relative max-w-xs flex-1 hidden md:block mx-8 cursor-pointer group"
                    >
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 group-hover:text-primary transition-colors">
                            <Search className="h-3.5 w-3.5" />
                        </div>
                        <input
                            type="text"
                            placeholder="Global search... (Ctrl+K)"
                            readOnly
                            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-1.5 pr-8 pl-9 text-xs text-slate-700 transition-all duration-200 hover:border-primary/45 cursor-pointer focus:outline-none"
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-2.5">
                            <kbd className="pointer-events-none hidden sm:inline-block rounded border border-slate-200 bg-white px-1.5 text-[8px] font-medium text-slate-400">
                                ⌘K
                            </kbd>
                        </div>
                    </div>

                    {/* Right: Actions (Notifications, Profile) */}
                    <div className="flex items-center gap-3.5">
                        
                        {/* Mobile Search Button */}
                        <button
                            onClick={() => setIsSearchOpen(true)}
                            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors focus:outline-none cursor-pointer md:hidden"
                            aria-label="Search"
                        >
                            <Search className="h-5 w-5" />
                        </button>

                        {/* 🔔 Notifications Dropdown */}
                        <NotificationDropdown 
                            buttonClassName="relative p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors focus:outline-none cursor-pointer"
                        />

                        {/* Split line */}
                        <div className="h-6 w-px bg-slate-200" />

                        {/* 👤 Admin Profile User Dropdown */}
                        <div className="relative" ref={profileRef}>
                            <div className="flex items-center gap-2 p-1 rounded-lg">
                                <div className="relative h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm ring-1 ring-slate-100">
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
                            </div>
                        </div>

                    </div>
                </header>

                {/* ─── MAIN CONTENT VIEWPORT ─── */}
                <main className={`flex-grow relative ${loading ? 'overflow-hidden h-[calc(100vh-4rem)]' : 'overflow-y-auto'} ${noCard ? 'p-2 sm:p-4' : 'p-4 sm:p-6 lg:p-8'}`}>
                    {loading && <FullPageLoader />}
                    <div className={noCard ? 'w-full' : 'mx-auto max-w-7xl'}>
                        {noCard ? (
                            <div className="min-h-[500px] w-full">
                                {children}
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 lg:p-8 shadow-sm min-h-[500px]">
                                {children}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* ─── GLOBAL COMMAND PALETTE SEARCH MODAL ─── */}
            {isSearchOpen && (
                <div 
                    onClick={handleBackdropClick}
                    className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-28 px-4 overflow-y-auto"
                >
                    <div 
                        ref={modalRef}
                        className="bg-white rounded-xl border border-slate-200/80 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[80vh] sm:max-h-[70vh] animate-in fade-in zoom-in-95 duration-150"
                    >
                        {/* Header Search Input */}
                        <div className="relative border-b border-slate-100 flex items-center">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                {isSearching ? (
                                    <Loader2 className="h-4.5 w-4.5 animate-spin text-primary" />
                                ) : (
                                    <Search className="h-4.5 w-4.5" />
                                )}
                            </div>
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Search books, orders, customers, coupons..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-transparent border-0 pl-11 pr-16 py-4 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0"
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1.5">
                                <span className="text-[9px] font-bold text-slate-400 border border-slate-200 bg-slate-50 px-1.5 py-0.5 rounded shadow-sm">
                                    ESC
                                </span>
                            </div>
                        </div>

                        {/* Search Body Content */}
                        <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                            {/* State 1: Guide / Empty Query */}
                            {searchQuery.trim().length < 2 && (
                                <div className="py-6 px-2 text-center sm:text-left">
                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 justify-center sm:justify-start">
                                        <Command className="h-3.5 w-3.5" />
                                        <span>Quick search guidelines</span>
                                    </div>
                                    <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                                        Type at least 2 characters to search across multiple system records.
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {[
                                            { label: 'Books', desc: 'Title, Author, ISBN-10, ISBN-13' },
                                            { label: 'Orders & Sales', desc: 'Order number, Customer name/email' },
                                            { label: 'Users', desc: 'Seller names, Shop titles, Customers' },
                                            { label: 'Riders & Coupons', desc: 'Rider registration, Promo codes' },
                                        ].map((tip, index) => (
                                            <div key={index} className="p-2.5 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                                                <p className="text-xs font-bold text-slate-700">{tip.label}</p>
                                                <p className="text-[10px] text-slate-400 mt-0.5">{tip.desc}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* State 2: No Results Found */}
                            {searchQuery.trim().length >= 2 && !isSearching && flatResults.length === 0 && (
                                <div className="py-12 text-center">
                                    <HelpCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                                    <p className="text-sm font-semibold text-slate-700">No results found</p>
                                    <p className="text-xs text-slate-450 mt-1">
                                        We couldn't find matches for "<span className="font-bold text-slate-600">{searchQuery}</span>".
                                    </p>
                                </div>
                            )}

                            {/* State 3: Search Results List */}
                            {searchQuery.trim().length >= 2 && flatResults.length > 0 && (
                                <div className="space-y-4">
                                    {(() => {
                                        let globalItemIndex = 0;
                                        const getCategoryIcon = (type) => {
                                            switch (type) {
                                                case 'books': return BookOpen;
                                                case 'orders': return ShoppingBag;
                                                case 'users': return User;
                                                case 'riders': return Bike;
                                                case 'categories': return Layers;
                                                case 'coupons': return Ticket;
                                                default: return Search;
                                            }
                                        };

                                        return ['books', 'orders', 'users', 'riders', 'categories', 'coupons'].map(type => {
                                            const items = searchResults[type] || [];
                                            if (items.length === 0) return null;
                                            
                                            return (
                                                <div key={type} className="space-y-1">
                                                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-2">
                                                        {type === 'books' && 'Books Catalog'}
                                                        {type === 'orders' && 'Orders & Sales'}
                                                        {type === 'users' && 'Sellers & Customers'}
                                                        {type === 'riders' && 'Delivery Riders'}
                                                        {type === 'categories' && 'Book Categories'}
                                                        {type === 'coupons' && 'Discount Coupons'}
                                                    </h3>
                                                    <div className="space-y-0.5">
                                                        {items.map(item => {
                                                            const currentIndex = globalItemIndex++;
                                                            const isSelected = activeIdx === currentIndex;
                                                            const Icon = getCategoryIcon(type);
                                                            
                                                            return (
                                                                <div
                                                                    key={item.id}
                                                                    onClick={() => {
                                                                        setIsSearchOpen(false);
                                                                        router.visit(item.url);
                                                                    }}
                                                                    onMouseEnter={() => setActiveIdx(currentIndex)}
                                                                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs transition-all cursor-pointer border-l-2 ${
                                                                        isSelected
                                                                            ? 'bg-primary/10 text-primary border-primary font-medium'
                                                                            : 'border-transparent text-slate-700 hover:bg-slate-50'
                                                                    }`}
                                                                >
                                                                    <div className="flex items-center gap-3 min-w-0">
                                                                        <div className={`p-1.5 rounded bg-slate-50 ${isSelected ? 'bg-white shadow-sm' : ''}`}>
                                                                            <Icon className={`h-4 w-4 shrink-0 ${isSelected ? 'text-primary' : 'text-slate-400'}`} />
                                                                        </div>
                                                                        <div className="min-w-0">
                                                                            <p className="font-semibold truncate text-slate-800">
                                                                                {type === 'books' && item.title}
                                                                                {type === 'orders' && `Order #${item.order_number}`}
                                                                                {type === 'users' && item.name}
                                                                                {type === 'riders' && item.name}
                                                                                {type === 'categories' && item.name}
                                                                                {type === 'coupons' && `Coupon: ${item.code}`}
                                                                            </p>
                                                                            <p className={`text-[10px] truncate mt-0.5 ${isSelected ? 'text-primary/80' : 'text-slate-400'}`}>
                                                                                {type === 'books' && `by ${item.author}`}
                                                                                {type === 'orders' && `Customer: ${item.customer_name}`}
                                                                                {type === 'users' && `${item.email} • ${item.detail}`}
                                                                                {type === 'riders' && `${item.email} • Vehicle: ${item.vehicle_number}`}
                                                                                {type === 'categories' && 'System Category'}
                                                                                {type === 'coupons' && `${item.type === 'percentage' ? `${item.value}%` : `₹${item.value}`} Discount`}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    
                                                                    <div className="text-[10px] shrink-0 font-bold ml-2">
                                                                        {type === 'books' && `₹${item.price}`}
                                                                        {type === 'orders' && (
                                                                            <span className={`px-1.5 py-0.5 rounded border text-[9px] capitalize ${
                                                                                item.status === 'delivered'
                                                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                                                    : item.status === 'cancelled'
                                                                                    ? 'bg-rose-50 text-rose-700 border-rose-100'
                                                                                    : 'bg-amber-50 text-amber-700 border-amber-100'
                                                                            }`}>
                                                                                {item.status}
                                                                            </span>
                                                                        )}
                                                                        {type === 'users' && (
                                                                            <span className={`capitalize px-1.5 py-0.5 rounded text-[9px] border ${
                                                                                item.role === 'seller' 
                                                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                                                                    : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                                                            }`}>
                                                                                {item.role}
                                                                            </span>
                                                                        )}
                                                                        {type === 'riders' && (
                                                                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] border border-slate-200">
                                                                                Rider
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            );
                                        });
                                    })()}
                                </div>
                            )}
                        </div>

                        {/* Search Footer Guide */}
                        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span>↑↓ to navigate</span>
                                <span className="h-3 w-px bg-slate-200" />
                                <span>Enter to select</span>
                                <span className="h-3 w-px bg-slate-200" />
                                <span>Esc to close</span>
                            </div>
                            <span className="font-semibold text-slate-400">KitabiAdda</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

