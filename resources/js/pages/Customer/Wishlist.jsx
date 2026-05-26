import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Heart, Trash2, BookOpen, ArrowRight, Tag, CheckCircle2, ShoppingCart } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import BookCard from '@/components/BookCard';
import toast from 'react-hot-toast';

export default function Wishlist({ wishlist = [] }) {
    const getImageUrl = (img) => {
        if (!img) return null;
        const path = typeof img === 'string' ? img : img.image_path;
        if (!path) return null;
        if (path.startsWith('http')) return path;
        if (path.startsWith('/storage/')) return path;
        if (path.startsWith('storage/')) return `/${path}`;
        return `/storage/${path}`;
    };

    const handleRemove = (bookId) => {
        router.post(route('customer.wishlist.toggle', {book: bookId}), {}, {
            preserveScroll: true,
        });
    };

    const handleAddToCart = (bookId) => {
        router.post(route('customer.cart.add', {book: bookId}), {}, {
            preserveScroll: true,
        });
    };

    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR', maximumFractionDigits: 0,
        }).format(value);

    return (
        <div className="min-h-screen bg-slate-50/50 py-10 sm:py-16">
            <Head title="My Wishlist - KitabiAdda" />

            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                {/* ─── PAGE TITLE & HEADER ─── */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 mb-10 gap-4">
                    <div className="space-y-1.5">
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                            <div className="h-10 w-10 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 shadow-sm animate-pulse">
                                <Heart className="h-5 w-5 fill-current" />
                            </div>
                            My Personal Wishlist
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 font-medium">
                            Keep track of all the books you love and plan to read.
                        </p>
                    </div>
                    {wishlist.length > 0 && (
                        <div className="inline-flex h-9 px-4 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-xs">
                            {wishlist.length} {wishlist.length === 1 ? 'Book' : 'Books'} Saved
                        </div>
                    )}
                </div>

                {/* ─── WISHLIST GRID ─── */}
                {wishlist.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {wishlist.map((book) => {
                            return (
                                <div key={book.id} className="relative group">
                                    <BookCard book={book} />
                                    <button
                                        onClick={() => handleRemove(book.id)}
                                        className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/95 text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-100 shadow-sm flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-300 cursor-pointer z-10"
                                        title="Remove from Wishlist"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => handleAddToCart(book.id)}
                                        className="absolute top-4 left-4 h-8 w-8 rounded-full bg-white/95 text-slate-500 hover:text-primary hover:bg-primary/10 border border-slate-100 shadow-sm flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-300 cursor-pointer z-10"
                                        title="Add to Cart"
                                    >
                                        <ShoppingCart className="h-4 w-4" />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    /* ─── HIGH-END EMPTY STATE ─── */
                    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white rounded-3xl border border-slate-200/70 shadow-sm space-y-6 animate-scale-up max-w-2xl mx-auto">
                        <div className="h-20 w-20 rounded-3xl bg-rose-50 flex items-center justify-center text-rose-400 border border-rose-100/50 shadow-inner relative group">
                            <Heart className="h-10 w-10 fill-rose-500/10 stroke-[1.5] group-hover:scale-110 transition-transform duration-300 animate-pulse" />
                            <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold shadow-sm">
                                0
                            </div>
                        </div>

                        <div className="space-y-2 max-w-sm">
                            <h3 className="text-lg font-extrabold text-slate-800 tracking-tight">Your Wishlist is Empty</h3>
                            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-semibold">
                                Browse our curated library catalog of thousands of books, discover rare classics, and save your favorites to this reading board.
                            </p>
                        </div>

                        <Link
                            href="/"
                            className="inline-flex h-10 px-6 items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
                        >
                            <ShoppingCart className="h-4 w-4" />
                            <span>Explore bookstore catalog</span>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}

Wishlist.layout = (page) => <AppLayout children={page} />;
