import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Heart, ShoppingCart, Sparkles } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import BookCard from '@/components/BookCard';

export default function Wishlist({ wishlist = [], recommendedBooks = [] }) {
    return (
        <div className="min-h-screen bg-[#fcfbf7] py-10 sm:py-16 paper-grain">
            <Head title="My Wishlist - KitabiAdda" />

            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                {/* Page Title & Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 mb-10 gap-4">
                    <div className="space-y-1.5">
                        <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 shrink-0">
                                <Heart className="h-4.5 w-4.5 fill-current" />
                            </div>
                            <span className="font-serif font-extrabold text-slate-900">My Personal Wishlist</span>
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 font-medium">
                            Keep track of all the books you love and plan to read.
                        </p>
                    </div>
                    {wishlist.length > 0 && (
                        <div className="inline-flex h-9 px-4 items-center justify-center rounded bg-primary/10 text-primary font-bold text-xs tracking-wider">
                            {wishlist.length} {wishlist.length === 1 ? 'Book' : 'Books'} Saved
                        </div>
                    )}
                </div>

                {/* WISHLIST SECTION */}
                {wishlist.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                        {wishlist.map((book) => (
                            <BookCard
                                key={book.id}
                                book={book}
                            />
                        ))}
                    </div>
                ) : (
                    /* HIGH-END EMPTY STATE */
                    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 space-y-6 max-w-2xl mx-auto shadow-2xs">
                        <div className="h-20 w-20 rounded bg-rose-50 flex items-center justify-center text-rose-400 border border-rose-100/50 relative group">
                            <Heart className="h-10 w-10 fill-rose-500/10 stroke-[1.5] group-hover:scale-110 transition-transform duration-300" />
                            <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                                0
                            </div>
                        </div>

                        <div className="space-y-2 max-w-sm">
                            <h3 className="text-lg font-bold text-slate-800 tracking-tight font-serif">Your Wishlist is Empty</h3>
                            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-semibold">
                                Browse our curated library catalog of thousands of books, discover rare classics, and save your favorites to this reading board.
                            </p>
                        </div>

                        <Link
                            href="/"
                            className="inline-flex h-10 px-6 items-center justify-center gap-2 rounded bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition duration-200 cursor-pointer shadow-xs"
                        >
                            <ShoppingCart className="h-4 w-4" />
                            <span>Explore Bookstore Catalog</span>
                        </Link>
                    </div>
                )}

                {/* RECOMMENDATIONS SHELF */}
                {recommendedBooks.length > 0 && (
                    <div className="border-t border-slate-200/80 pt-12 mt-16 space-y-6">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                                <Sparkles className="h-4.5 w-4.5" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 font-serif leading-none">
                                    Recommended for you
                                </h2>
                                <p className="text-xs text-slate-400 mt-1 font-semibold leading-none">
                                    Handpicked literary treasures you might enjoy.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
                            {recommendedBooks.slice(0, 5).map((recBook) => (
                                <BookCard
                                    key={recBook.id}
                                    book={recBook}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

Wishlist.layout = (page) => <AppLayout children={page} />;
