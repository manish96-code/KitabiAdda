import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { BookOpenCheck, Flame, ArrowRight, ChevronDown } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import BookCard from '@/components/BookCard';

const Home = ({ books = [], categories = [], search = '' }) => {
    const { appName } = usePage().props;
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // Filter books locally by selected category
    const filteredBooks = selectedCategoryId
        ? books.filter(book => book.category?.id === selectedCategoryId)
        : books;

    return (
        <div className="min-h-screen bg-background pb-16">
            <Head title="Welcome to Bookstore Hub - KitabiAdda" />

            {/* ─── HERO SECTION ─── */}
            {/* <section className="mx-auto max-w-5xl flex flex-col items-center justify-center px-4 pt-14 pb-10 text-center">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-primary/5 border border-primary/10 px-4 py-1.5 text-xs font-bold text-primary">
                    <BookOpenCheck className="h-4 w-4" />
                    Welcome to the Bookstore Hub
                </div>

                <h1
                    className="text-4xl leading-tight font-extrabold tracking-tight text-foreground sm:text-6xl max-w-3xl"
                    style={{ fontFamily: '"Libre Baskerville", "Georgia", serif' }}
                >
                    Find your next favorite story at{' '}
                    <span className="text-primary">
                        {appName === 'KitabiAdda' ? (
                            <>
                                Kitabi<span className="text-foreground">Adda</span>
                            </>
                        ) : appName}
                    </span>
                </h1>

                <p className="mt-6 max-w-2xl text-sm sm:text-base leading-relaxed font-medium text-secondary">
                    Explore thousands of handpicked titles, bestsellers, and
                    timeless classics. Connect with fellow bibliophiles in our
                    growing community.
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                    <button className="bg-primary px-7 py-3 text-xs font-bold text-white hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200">
                        Browse Books
                    </button>
                    <button className="border border-border bg-white px-7 py-3 text-xs font-bold text-secondary hover:text-foreground hover:bg-slate-50 transition-all">
                        Our Story
                    </button>
                </div>
            </section> */}

            {/* FEATURED BOOKS SECTION */}
            <section className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16 mt-4">
                <div className="flex items-center justify-between border-b border-border pb-5 mb-8">
                    <div className="space-y-1">
                        <h2
                            className="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2"
                            style={{ fontFamily: '"Libre Baskerville", "Georgia", serif' }}
                        >
                            <Flame className="h-5 w-5 text-rose-500 fill-rose-500/20" />
                            Recently Added Books
                        </h2>
                        <p className="text-xs text-secondary font-medium">
                            Explore the latest hand-picked additions to our storefront.
                        </p>
                    </div>

                    <div className="relative">
                        <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="flex items-center gap-1.5 cursor-pointer group text-sm font-semibold text-secondary hover:text-primary transition-colors focus:outline-none"
                        >
                            <span>
                                {selectedCategoryId
                                    ? categories.find(c => c.id === selectedCategoryId)?.name
                                    : 'Browse by Category'}
                            </span>
                            <ChevronDown className="h-4 w-4 text-secondary/60 group-hover:translate-y-0.5 transition-transform" />
                        </button>

                        {isDropdownOpen && (
                            <>
                                {/* Overlay to close dropdown when clicking outside */}
                                <div
                                    className="fixed inset-0 z-40 cursor-default"
                                    onClick={() => setIsDropdownOpen(false)}
                                />
                                <div className="absolute right-0 mt-2 w-48 bg-white border border-border rounded-lg shadow-md py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-100">
                                    <button
                                        onClick={() => {
                                            setSelectedCategoryId(null);
                                            setIsDropdownOpen(false);
                                        }}
                                        className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors hover:bg-slate-50 cursor-pointer ${
                                            !selectedCategoryId ? 'text-primary' : 'text-slate-600'
                                        }`}
                                    >
                                        All Categories
                                    </button>
                                    <div className="h-px bg-border my-1" />
                                    {categories.map(category => (
                                        <button
                                            key={category.id}
                                            onClick={() => {
                                                setSelectedCategoryId(category.id);
                                                setIsDropdownOpen(false);
                                            }}
                                            className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors hover:bg-slate-50 cursor-pointer ${
                                                selectedCategoryId === category.id ? 'text-primary font-semibold' : 'text-slate-600'
                                            }`}
                                        >
                                            {category.name}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {filteredBooks.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
                        {filteredBooks.map((book) => {
                            const coverImage = book.images?.find(img => img.is_cover) || book.images?.[0];
                            return (
                                <BookCard
                                    key={book.id}
                                    id={book.id}
                                    title={book.title}
                                    author={book.author}
                                    selling_price={book.selling_price}
                                    mrp={book.mrp}
                                    image_path={coverImage?.image_path}
                                    condition={book.condition}
                                    category_name={book.category?.name}
                                />
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-white border border-border rounded-lg p-12 text-center">
                        <BookOpenCheck className="h-16 w-16 text-secondary/20 mx-auto mb-4 stroke-[1.5]" />
                        <h3
                            className="text-lg font-bold text-foreground"
                            style={{ fontFamily: '"Libre Baskerville", "Georgia", serif' }}
                        >
                            No books listed yet
                        </h3>
                        <p className="text-xs text-secondary mt-2 max-w-xs mx-auto">
                            Check back later or register as a seller to list your own bookstore collection!
                        </p>
                    </div>
                )}

            </section>

        </div>
    );
};

Home.layout = AppLayout;

export default Home;
