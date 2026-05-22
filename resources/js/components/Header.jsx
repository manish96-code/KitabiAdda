import { useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    BookOpen,
    Search,
    Heart,
    ShoppingCart,
    Menu,
    X,
    LogIn,
} from 'lucide-react';

const Header = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border bg-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between gap-4">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="rounded bg-primary p-1.5 text-white">
                                <BookOpen className="h-4.5 w-4.5" />
                            </div>
                            <span className="text-lg font-bold tracking-tight text-foreground">
                                Kitabi
                                <span className="font-semibold text-secondary">
                                    Adda
                                </span>
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation Links */}
                    <nav className="hidden items-center gap-6 md:flex">
                        <Link
                            href="/"
                            className="text-sm font-medium text-secondary transition-colors duration-150 hover:text-foreground"
                        >
                            Home
                        </Link>
                        <Link
                            href="/about"
                            className="text-sm font-medium text-secondary transition-colors duration-150 hover:text-foreground"
                        >
                            About
                        </Link>
                        <Link
                            href="/contact"
                            className="text-sm font-medium text-secondary transition-colors duration-150 hover:text-foreground"
                        >
                            Contact
                        </Link>
                    </nav>

                    {/* Desktop Search Bar - Flat & Clean */}
                    <div className="relative mx-4 hidden max-w-sm flex-1 lg:flex">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                            <Search className="h-4 w-4" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search books, authors..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-md border border-border bg-slate-50 py-1.5 pr-3 pl-9 text-xs text-slate-800 transition-all duration-150 focus:border-primary focus:bg-white focus:outline-none"
                        />
                    </div>

                    {/* Right Side Options */}
                    <div className="hidden items-center gap-4 md:flex">
                        {/* Wishlist */}
                        <Link
                            href="/wishlist"
                            className="relative rounded p-1.5 text-secondary transition-colors duration-150 hover:bg-slate-100 hover:text-foreground"
                            aria-label="Wishlist"
                        >
                            <Heart className="h-4.5 w-4.5" />
                            <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-sm bg-rose-600 text-[9px] font-bold text-white">
                                3
                            </span>
                        </Link>

                        {/* Cart */}
                        <Link
                            href="/cart"
                            className="relative rounded p-1.5 text-secondary transition-colors duration-150 hover:bg-slate-100 hover:text-foreground"
                            aria-label="Shopping Cart"
                        >
                            <ShoppingCart className="h-4.5 w-4.5" />
                            <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-sm bg-primary text-[9px] font-bold text-white">
                                2
                            </span>
                        </Link>

                        <div className="h-4 w-px bg-border" />

                        {/* Auth Buttons */}
                        <div className="flex items-center gap-2">
                            <Link
                                href="/login"
                                className="px-3 py-1.5 text-xs font-medium text-secondary transition-colors duration-150 hover:text-foreground"
                            >
                                Login
                            </Link>
                            <Link
                                href="/register"
                                className="rounded-md bg-primary px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition-colors duration-150 hover:opacity-90"
                            >
                                Register
                            </Link>
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="flex items-center gap-2 md:hidden">
                        <button
                            onClick={() =>
                                setIsMobileMenuOpen(!isMobileMenuOpen)
                            }
                            className="rounded p-1.5 text-secondary transition-colors hover:bg-slate-100"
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
                            href="/"
                            className="rounded px-2.5 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-slate-50 hover:text-foreground"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Home
                        </Link>
                        <Link
                            href="/about"
                            className="rounded px-2.5 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-slate-50 hover:text-foreground"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            About
                        </Link>
                        <Link
                            href="/contact"
                            className="rounded px-2.5 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-slate-50 hover:text-foreground"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Contact
                        </Link>
                    </nav>

                    <div className="h-px bg-border" />

                    {/* Actions & Buttons */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-around rounded-md bg-slate-50 py-1">
                            <Link
                                href="/wishlist"
                                className="flex items-center gap-1.5 px-3 py-1 text-secondary transition-colors hover:text-rose-600"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <div className="relative">
                                    <Heart className="h-4.5 w-4.5" />
                                    <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-sm bg-rose-600 text-[8px] font-bold text-white">
                                        3
                                    </span>
                                </div>
                                <span className="text-xs font-medium">
                                    Wishlist
                                </span>
                            </Link>

                            <Link
                                href="/cart"
                                className="flex items-center gap-1.5 px-3 py-1 text-secondary transition-colors hover:text-primary"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <div className="relative">
                                    <ShoppingCart className="h-4.5 w-4.5" />
                                    <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-sm bg-primary text-[8px] font-bold text-white">
                                        2
                                    </span>
                                </div>
                                <span className="text-xs font-medium">
                                    Cart
                                </span>
                            </Link>
                        </div>

                        <div className="mt-1 grid grid-cols-2 gap-2">
                            <Link
                                href="/login"
                                className="flex items-center justify-center gap-1 rounded-md border border-border py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-slate-50"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <LogIn className="h-3.5 w-3.5" />
                                Login
                            </Link>
                            <Link
                                href="/register"
                                className="flex items-center justify-center rounded-md bg-primary py-1.5 text-xs font-medium text-white transition-colors hover:opacity-90"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                Register
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
};

export default Header;
