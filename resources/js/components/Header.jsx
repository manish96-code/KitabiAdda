import { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import {
    BookOpen,
    Search,
    Heart,
    ShoppingCart,
    Menu,
    X,
    LogIn,
    User,
    LogOut,
    Store,
} from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';

const Header = () => {
    const { auth, appName, search } = usePage().props;
    const user = auth?.user;
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState(search || '');

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border bg-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between gap-4">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <Link href="/" className="flex items-center gap-2 cursor-pointer">
                            <div className="rounded bg-primary p-1.5 text-white">
                                <BookOpen className="h-4.5 w-4.5" />
                            </div>
                            <span className="text-lg font-bold tracking-tight text-foreground">
                                {appName === 'KitabiAdda' ? (
                                    <>
                                        Kitabi<span className="font-semibold text-secondary">Adda</span>
                                    </>
                                ) : appName}
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation Links */}
                    <nav className="hidden items-center gap-6 md:flex">
                        <Link
                            href={route('home')}
                            className="text-sm font-medium text-secondary transition-colors duration-150 hover:text-foreground cursor-pointer"
                        >
                            Home
                        </Link>
                        <Link
                            href="/about"
                            className="text-sm font-medium text-secondary transition-colors duration-150 hover:text-foreground cursor-pointer"
                        >
                            About
                        </Link>
                        <Link
                            href="/contact"
                            className="text-sm font-medium text-secondary transition-colors duration-150 hover:text-foreground cursor-pointer"
                        >
                            Contact
                        </Link>
                        <Link
                            href={route('seller.login')}
                            className="text-xs font-semibold text-indigo-600 transition-colors duration-150 hover:text-indigo-700 cursor-pointer flex items-center gap-1 bg-indigo-50 px-2.5 py-1 rounded"
                        >
                            <Store className="h-3.5 w-3.5" />
                            Sell on {appName === 'KitabiAdda' ? 'KitabiAdda' : appName}
                        </Link>
                    </nav>

                    {/* Desktop Search Bar - Flat & Clean */}
                    <div className="relative mx-4 hidden max-w-sm flex-1 lg:flex items-center">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                            <Search className="h-4 w-4" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search books, authors..."
                            value={searchQuery}
                            onChange={(e) => {
                                const value = e.target.value;
                                setSearchQuery(value);
                                clearTimeout(window.__searchDebounce);
                                window.__searchDebounce = setTimeout(() => {
                                    router.get(route('home'), value ? { search: value } : {}, { preserveState: true });
                                }, 300);
                            }}
                            className="w-full rounded-md border border-border bg-slate-50 py-1.5 pr-8 pl-9 text-xs text-slate-800 transition-all duration-150 focus:border-primary focus:bg-white focus:outline-none"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    clearTimeout(window.__searchDebounce);
                                    router.get(route('home'), {}, { preserveState: true });
                                }}
                                className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-slate-400 hover:text-foreground cursor-pointer focus:outline-none"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    {/* Right Side Options */}
                    <div className="hidden items-center gap-4 md:flex">
                        {/* Wishlist */}
                        <Link
                            href="/wishlist"
                            className="relative rounded p-1.5 text-secondary transition-colors duration-150 hover:bg-slate-100 hover:text-foreground cursor-pointer"
                            aria-label="Wishlist"
                        >
                            <Heart className="h-4.5 w-4.5" />
                            {(auth?.wishlist_count ?? 0) > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-sm bg-rose-600 text-[9px] font-bold text-white">
                                    {auth.wishlist_count}
                                </span>
                            )}
                        </Link>

                        {/* Cart */}
                        <Link
                            href="/cart"
                            className="relative rounded p-1.5 text-secondary transition-colors duration-150 hover:bg-slate-100 hover:text-foreground cursor-pointer"
                            aria-label="Shopping Cart"
                        >
                            <ShoppingCart className="h-4.5 w-4.5" />
                            {(auth?.cart_count ?? 0) > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-sm bg-primary text-[9px] font-bold text-white">
                                    {auth.cart_count}
                                </span>
                            )}
                        </Link>

                        {/* Notifications Dropdown (Logged in only) */}
                        {user && (
                            <NotificationDropdown />
                        )}

                        <div className="h-4 w-px bg-border" />

                        {/* Auth Buttons / Profile Dropdown */}
                        <div className="flex items-center gap-2">
                            {user ? (
                                <div className="relative">
                                    <button
                                        onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                                        className="flex items-center gap-2 rounded-md bg-slate-50 border border-border px-3 py-1.5 text-xs font-semibold text-secondary transition-colors hover:bg-slate-100 hover:text-foreground cursor-pointer"
                                    >
                                        <User className="h-3.5 w-3.5 text-primary" />
                                        <span className="capitalize">{user.name}</span>
                                    </button>

                                    {isProfileMenuOpen && (
                                        <>
                                            {/* Overlay to close profile dropdown on clicking outside */}
                                            <div
                                                className="fixed inset-0 z-40 cursor-default"
                                                onClick={() => setIsProfileMenuOpen(false)}
                                            />
                                            <div className="absolute right-0 mt-2 w-48 rounded-md border border-border bg-white py-1 shadow-lg z-50">
                                                <div className="px-4 py-2 border-b border-border">
                                                    <p className="text-xs font-bold text-foreground truncate capitalize">{user.name}</p>
                                                    <p className="text-[10px] text-secondary truncate">{user.email}</p>
                                                </div>
                                                <Link
                                                    href={route('customer.profile')}
                                                    onClick={() => setIsProfileMenuOpen(false)}
                                                    className="block px-4 py-2 text-xs text-secondary hover:bg-slate-50 hover:text-foreground transition-colors cursor-pointer"
                                                >
                                                    My Profile
                                                </Link>
                                                <Link
                                                    href={route('customer.orders')}
                                                    onClick={() => setIsProfileMenuOpen(false)}
                                                    className="block px-4 py-2 text-xs text-secondary hover:bg-slate-50 hover:text-foreground transition-colors cursor-pointer"
                                                >
                                                    My Orders
                                                </Link>
                                                <Link
                                                    href={route('customer.logout')}
                                                    method="post"
                                                    as="button"
                                                    onClick={() => setIsProfileMenuOpen(false)}
                                                    className="w-full text-left block px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors border-t border-border flex items-center gap-1.5 cursor-pointer"
                                                >
                                                    <LogOut className="h-3.5 w-3.5" />
                                                    Logout
                                                </Link>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <Link
                                        href={route('customer.login')}
                                        className="px-3 py-1.5 text-xs font-medium text-secondary transition-colors duration-150 hover:text-foreground cursor-pointer"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        href={route('customer.register')}
                                        className="rounded-md bg-primary px-3.5 py-1.5 text-xs font-medium text-white transition-colors duration-150 hover:opacity-90 cursor-pointer"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="flex items-center gap-2 md:hidden">
                        {/* Mobile Bell Icon Dropdown */}
                        {user && (
                            <div className="mr-1">
                                <NotificationDropdown mobile={true} />
                            </div>
                        )}

                        <button
                            onClick={() =>
                                setIsMobileMenuOpen(!isMobileMenuOpen)
                            }
                            className="rounded p-1.5 text-secondary transition-colors hover:bg-slate-100 cursor-pointer"
                            aria-label="Toggle Menu"
                        >
                            {isMobileMenuOpen ? (
                                <X className="h-5 w-5" />
                            ) : (
                                <Menu className="h-5 w-5" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Dropdown Menu */}
            {isMobileMenuOpen && (
                <div className="space-y-3 border-t border-border bg-white px-4 py-3 md:hidden">
                    {/* Search Input for Mobile */}
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                            <Search className="h-4 w-4" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search books..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-md border border-border bg-slate-50 py-1.5 pr-3 pl-9 text-xs text-slate-800 transition-all duration-150 focus:border-primary focus:bg-white focus:outline-none"
                        />
                    </div>

                    {/* Links */}
                    <nav className="flex flex-col gap-1">
                        <Link
                            href={route('home')}
                            className="rounded px-2.5 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-slate-50 hover:text-foreground cursor-pointer"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Home
                        </Link>
                        <Link
                            href="/about"
                            className="rounded px-2.5 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-slate-50 hover:text-foreground cursor-pointer"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            About
                        </Link>
                        <Link
                            href="/contact"
                            className="rounded px-2.5 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-slate-50 hover:text-foreground cursor-pointer"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Contact
                        </Link>
                        <Link
                            href={route('seller.login')}
                            className="rounded px-2.5 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50/50 hover:bg-indigo-50 transition-colors cursor-pointer flex items-center gap-1.5"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            <Store className="h-3.5 w-3.5" />
                            Sell on {appName === 'KitabiAdda' ? 'KitabiAdda' : appName}
                        </Link>
                    </nav>

                    <div className="h-px bg-border" />

                    {/* Actions & Buttons */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-around rounded-md bg-slate-50 py-1">
                            <Link
                                href={route('customer.wishlist.index')}
                                className="flex items-center gap-1.5 px-3 py-1 text-secondary transition-colors hover:text-rose-600 cursor-pointer"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <div className="relative">
                                    <Heart className="h-4.5 w-4.5" />
                                    {(auth?.wishlist_count ?? 0) > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-sm bg-rose-600 text-[8px] font-bold text-white">
                                            {auth?.wishlist_count ?? 0}
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs font-medium">
                                    Wishlist
                                </span>
                            </Link>
 
                            <Link
                                href={route('customer.cart.index')}
                                className="flex items-center gap-1.5 px-3 py-1 text-secondary transition-colors hover:text-primary cursor-pointer"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <div className="relative">
                                    <ShoppingCart className="h-4.5 w-4.5" />
                                    {(auth?.cart_count ?? 0) > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-sm bg-primary text-[8px] font-bold text-white">
                                            {auth?.cart_count ?? 0}
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs font-medium">
                                    Cart
                                </span>
                            </Link>
                        </div>

                        <div className="mt-1">
                            {user ? (
                                <div className="space-y-2">
                                    <div className="rounded-md bg-slate-50 border border-border px-3 py-2">
                                        <p className="text-xs font-bold text-foreground truncate capitalize">{user.name}</p>
                                        <p className="text-[10px] text-secondary truncate">{user.email}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Link
                                            href={route('customer.profile')}
                                            className="flex items-center justify-center gap-1 rounded-md border border-border py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-slate-50 cursor-pointer"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            My Profile
                                        </Link>
                                        <Link
                                            href={route('customer.orders')}
                                            className="flex items-center justify-center gap-1 rounded-md border border-border py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-slate-50 cursor-pointer"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            My Orders
                                        </Link>
                                        <Link
                                            href={route('customer.logout')}
                                            method="post"
                                            as="button"
                                            className="w-full flex items-center justify-center gap-1.5 rounded-md bg-red-50 border border-red-200 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-100 cursor-pointer"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            <LogOut className="h-3.5 w-3.5" />
                                            Logout
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-2">
                                    <Link
                                        href={route('customer.login')}
                                        className="flex items-center justify-center gap-1 rounded-md border border-border py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-slate-50 cursor-pointer"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        <LogIn className="h-3.5 w-3.5" />
                                        Login
                                    </Link>
                                    <Link
                                        href={route('customer.register')}
                                        className="flex items-center justify-center rounded-md bg-primary py-1.5 text-xs font-medium text-white transition-colors hover:opacity-90 cursor-pointer"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        Register
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
};

export default Header;
