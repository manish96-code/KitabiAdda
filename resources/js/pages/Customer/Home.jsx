import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { BookOpenCheck, Flame, ArrowRight } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import BookCard from '@/components/BookCard';

const Home = ({ books = [] }) => {
    const { appName } = usePage().props;

    return (
        <div className="min-h-screen bg-slate-50/50 pb-16">
            <Head title="Welcome to Bookstore Hub - KitabiAdda" />

            {/* ─── HERO SHOWCASE ─── */}
            <main className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 pt-16 pb-12 text-center">
                <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-primary/10 bg-primary/5 px-4 py-1.5 text-xs font-bold text-primary shadow-xs">
                    <BookOpenCheck className="h-4 w-4" />
                    Welcome to the Bookstore Hub
                </div>
                
                <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-slate-800 sm:text-6xl max-w-3xl">
                    Find your next favorite story at{' '}
                    <span className="text-primary bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                        {appName === 'KitabiAdda' ? (
                            <>
                                Kitabi<span className="font-extrabold text-slate-700">Adda</span>
                            </>
                        ) : appName}
                    </span>
                </h1>
                
                <p className="mt-6 max-w-2xl text-sm sm:text-base leading-relaxed font-semibold text-slate-400">
                    Explore thousands of handpicked titles, bestsellers, and
                    timeless classics. Connect with fellow bibliophiles in our
                    growing community.
                </p>
                
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                    <button className="rounded-xl bg-primary px-6 py-3 text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200">
                        Browse Books
                    </button>
                    <button className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">
                        Our Story
                    </button>
                </div>
            </main>

            {/* ─── FEATURED BOOKS SECTION ─── */}
            <section className="max-w-6xl mx-auto px-4 mt-8">
                <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-8">
                    <div className="space-y-1">
                        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                            <Flame className="h-5 w-5 text-rose-500 fill-rose-500/20" />
                            Recently Added Books
                        </h2>
                        <p className="text-xs text-slate-400 font-medium">Explore the latest hand-picked additions to our storefront.</p>
                    </div>
                    
                    <Link
                        href="#"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline group"
                    >
                        <span>View All Books</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                </div>

                {books.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {books.map((book) => {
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
                    <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-xs">
                        <BookOpenCheck className="h-16 w-16 text-slate-200 mx-auto mb-4 stroke-[1.5]" />
                        <h3 className="text-base font-bold text-slate-700">No books listed yet</h3>
                        <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Check back later or register as a seller to list your own bookstore collection!</p>
                    </div>
                )}
            </section>
        </div>
    );
};

Home.layout = AppLayout;

export default Home;
