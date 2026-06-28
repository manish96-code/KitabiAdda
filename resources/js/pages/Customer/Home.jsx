import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import {
    BookOpen,
    Flame,
    ArrowRight,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Star,
    Sparkles,
    Award,
    Package,
    Bookmark,
    Search,
    BookOpenCheck,
    Mail,
    CheckCircle
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import BookCard from '@/components/BookCard';

const Home = ({ books = [], trendingBooks = [], newArrivals = [], categories = [], search = '', banners = [] }) => {
    const { appName } = usePage().props;
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [activeSlide, setActiveSlide] = useState(0);
    const [emailSubscribed, setEmailSubscribed] = useState(false);
    const [emailInput, setEmailInput] = useState('');

    const carouselBanners = banners || [];

    // Carousel auto-rotate effect
    useEffect(() => {
        if (carouselBanners.length <= 1) return;
        const timer = setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % carouselBanners.length);
        }, 6000);
        return () => clearInterval(timer);
    }, [carouselBanners.length]);

    const trendingRef = useRef(null);
    const newArrivalsRef = useRef(null);
    const fictionRef = useRef(null);
    const academicRef = useRef(null);

    const scrollShelf = (ref, direction) => {
        if (ref.current) {
            const { scrollLeft, clientWidth } = ref.current;
            const offset = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
            ref.current.scrollTo({ left: scrollLeft + offset, behavior: 'smooth' });
        }
    };

    // Filter books locally by selected category
    const filteredBooks = selectedCategoryId
        ? books.filter(book => book.category?.id === selectedCategoryId)
        : books;


    // Filter categories for Fiction and Academic
    const fictionBooks = books.filter(book =>
        book.category?.name?.toLowerCase().includes('fiction') ||
        book.category_name?.toLowerCase().includes('fiction')
    );
    const academicBooks = books.filter(book =>
        book.category?.name?.toLowerCase().includes('academic') ||
        book.category?.name?.toLowerCase().includes('non-fiction') ||
        book.category?.name?.toLowerCase().includes('science') ||
        book.category_name?.toLowerCase().includes('academic')
    );

    // Interactive Author Spotlight list
    const featuredAuthors = [
        {
            name: 'Haruki Murakami',
            image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80',
            genre: 'Magical Realism / Fiction'
        },
        {
            name: 'Jane Austen',
            image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&h=200&q=80',
            genre: 'Classic Romance / Satire'
        },
        {
            name: 'George Orwell',
            image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80',
            genre: 'Dystopian / Political Fiction'
        },
        {
            name: 'Virginia Woolf',
            image: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=200&h=200&q=80',
            genre: 'Modernism / Feminist Prose'
        },
        {
            name: 'Franz Kafka',
            image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=80',
            genre: 'Existential / Absurdist Drama'
        }
    ];

    const handleAuthorClick = (authorName) => {
        router.get(route('books.index'), { search: authorName });
    };

    const handleSubscribeSubmit = (e) => {
        e.preventDefault();
        if (emailInput.trim()) {
            setEmailSubscribed(true);
            setEmailInput('');
        }
    };

    return (
        <div className="min-h-screen bg-[#fcfbf7] pb-16 paper-grain">
            <Head title="Browse Premium Books - KitabiAdda" />

            {/* If search query is active, show flat Search Results view */}
            {search ? (
                <div className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16 pt-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-5 mb-8 gap-4">
                        <div>
                            <span className="text-xs uppercase tracking-widest font-semibold text-indigo-600 flex items-center gap-1.5 mb-1">
                                <Search className="h-3.5 w-3.5" /> Search Catalog
                            </span>
                            <h1 className="text-2xl font-extrabold text-slate-900" style={{ fontFamily: '"Libre Baskerville", serif' }}>
                                Results for "{search}"
                            </h1>
                        </div>
                        <Link
                            href="/"
                            className="inline-flex items-center text-xs font-bold text-slate-600 hover:text-indigo-600 border border-slate-300 rounded px-4 py-2 bg-white transition-all shadow-2xs hover:shadow-xs"
                        >
                            ← Back to Bookstore Home
                        </Link>
                    </div>

                    {books.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {books.map((book) => (
                                <BookCard key={book.id} book={book} />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white border border-slate-200 rounded-lg p-16 text-center max-w-xl mx-auto shadow-2xs">
                            <BookOpenCheck className="h-16 w-16 text-slate-300 mx-auto mb-4 stroke-[1.2]" />
                            <h3 className="text-lg font-bold text-slate-800" style={{ fontFamily: '"Libre Baskerville", serif' }}>
                                No titles matched your search
                            </h3>
                            <p className="text-xs text-slate-500 mt-2 max-w-xs mx-auto">
                                Double-check your spelling, search for a different author, or explore all genres.
                            </p>
                            <Link
                                href="/"
                                className="mt-6 inline-block bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white rounded-md hover:bg-indigo-700 transition-all shadow-xs"
                            >
                                Clear Search Filter
                            </Link>
                        </div>
                    )}
                </div>
            ) : (
                <>
                    {/* ─── QUICK CATEGORIES BAR ─── */}
                    <section className="bg-white border-b border-slate-200 py-3 sticky top-16 z-30 shadow-xs">
                        <div className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16 flex items-center justify-between gap-6 overflow-x-auto no-scrollbar">
                            <div className="flex items-center gap-2 flex-shrink-0">
                                <Sparkles className="h-4.5 w-4.5 text-indigo-600" />
                                <span className="text-xs font-bold text-slate-700 tracking-wider uppercase">Genres:</span>
                            </div>
                            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                                <button
                                    onClick={() => router.get(route('books.index'))}
                                    className="px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                                >
                                    All Genres
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        onClick={() => router.get(route('books.index'), { category: cat.slug })}
                                        className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900"
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* ─── HERO CAROUSEL SECTION ─── */}
                    {carouselBanners.length > 0 && (
                        <section className="relative overflow-hidden bg-[#faf9f5] border-b border-slate-200">
                            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
                                <div className="relative aspect-[3/1] w-full rounded-2xl overflow-hidden shadow-sm group">
                                    {/* Banners slides wrapper */}
                                    <div className="absolute inset-0 flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
                                        {carouselBanners.map((banner, index) => (
                                            <div key={index} className="relative min-w-full h-full flex flex-col justify-end p-6 md:p-12 text-white">
                                                {/* Background image overlay */}
                                                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${banner.image}')` }} />
                                                {/* Soft Gradient Overlay for text contrast */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                                                {/* Text Content */}
                                                <div className="relative z-10 max-w-lg space-y-2 md:space-y-4">
                                                    {banner.badge && (
                                                        <span className="inline-block bg-amber-500/90 text-[10px] font-bold tracking-widest text-slate-950 px-2.5 py-1 rounded uppercase">
                                                            {banner.badge}
                                                        </span>
                                                    )}
                                                    {banner.title && (
                                                        <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight" style={{ fontFamily: '"Libre Baskerville", serif' }}>
                                                            {banner.title}
                                                        </h2>
                                                    )}
                                                    {banner.subtitle && (
                                                        <p className="text-xs md:text-sm text-slate-200 leading-relaxed font-medium">
                                                            {banner.subtitle}
                                                        </p>
                                                    )}
                                                    {banner.linkText && (
                                                        <button className="inline-flex items-center gap-1.5 bg-white text-slate-900 px-5 py-2.5 rounded text-xs font-bold shadow-xs hover:bg-slate-100 hover:translate-x-0.5 transition-all mt-2 cursor-pointer">
                                                            {banner.linkText} <ArrowRight className="h-3.5 w-3.5" />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Slide controls */}
                                    <button
                                        onClick={() => setActiveSlide((prev) => (prev - 1 + carouselBanners.length) % carouselBanners.length)}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-slate-900/40 text-white hover:bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>
                                    <button
                                        onClick={() => setActiveSlide((prev) => (prev + 1) % carouselBanners.length)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-slate-900/40 text-white hover:bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>

                                    {/* Slide dots indicators */}
                                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-20">
                                        {carouselBanners.map((_, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setActiveSlide(index)}
                                                className={`h-2 rounded-full transition-all duration-300 ${activeSlide === index ? 'w-6 bg-white' : 'w-2 bg-white/50'}`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* ─── SECTION: SELECTED CATEGORY FILTER (IF SELECTED) ─── */}
                    {selectedCategoryId && (
                        <section className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16 mt-8">
                            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                                <div className="space-y-1">
                                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2" style={{ fontFamily: '"Libre Baskerville", serif' }}>
                                        <Bookmark className="h-5 w-5 text-indigo-600 fill-indigo-100" />
                                        Filtered Category
                                    </h2>
                                </div>
                                <button
                                    onClick={() => setSelectedCategoryId(null)}
                                    className="text-xs font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
                                >
                                    Clear Filter
                                </button>
                            </div>

                            {filteredBooks.length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                    {filteredBooks.map((book) => (
                                        <BookCard key={book.id} book={book} />
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white border border-slate-200 rounded-lg p-12 text-center shadow-3xs">
                                    <BookOpen className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                                    <h4 className="text-sm font-bold text-slate-700">No books found in this genre</h4>
                                    <p className="text-xs text-slate-500 mt-1">Check back later or browse other hot genres.</p>
                                </div>
                            )}
                        </section>
                    )}

                    {/* ─── HOME SHELVES (Default Curated Homepage Rows) ─── */}
                    <div className="space-y-12 md:space-y-16 mt-10">

                        {/* SHELF 1: BEST SELLERS & TRENDING */}
                        <section className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16 relative">
                            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                                <div className="space-y-1">
                                    <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2" style={{ fontFamily: '"Libre Baskerville", serif' }}>
                                        <Flame className="h-5 w-5 text-rose-500 fill-rose-500/20 animate-pulse" />
                                        Bestsellers & Trending
                                    </h2>
                                    <p className="text-xs text-slate-500 font-medium">The most read and critically acclaimed books this week.</p>
                                </div>

                                <div className="flex items-center gap-4">
                                    <Link
                                        href={route('books.index', { sort: 'popular' })}
                                        className="hidden sm:inline-flex items-center text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                                    >
                                        View All &rarr;
                                    </Link>
                                </div>
                            </div>

                            {trendingBooks.length > 0 ? (
                                <div className="relative group/shelf">
                                    {/* Left Hover Arrow - Hidden on Mobile */}
                                    <button
                                        onClick={() => scrollShelf(trendingRef, 'left')}
                                        className="absolute left-[-22px] top-1/2 -translate-y-1/2 z-20 hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-slate-250 bg-white shadow-md text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 opacity-0 group-hover/shelf:opacity-100 cursor-pointer"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>

                                    {/* Right Hover Arrow - Hidden on Mobile */}
                                    <button
                                        onClick={() => scrollShelf(trendingRef, 'right')}
                                        className="absolute right-[-22px] top-1/2 -translate-y-1/2 z-20 hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-slate-250 bg-white shadow-md text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 opacity-0 group-hover/shelf:opacity-100 cursor-pointer"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>

                                    <div
                                        ref={trendingRef}
                                        className="flex gap-5 overflow-x-auto no-scrollbar scroll-smooth py-2 px-1"
                                    >
                                        {trendingBooks.map((book) => (
                                            <div key={book.id} className="w-[185px] sm:w-[225px] flex-shrink-0 flex flex-col">
                                                <BookCard book={book} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white border border-slate-200 rounded p-8 text-center text-xs text-slate-500">
                                    Bestsellers are being compiled. Check back shortly.
                                </div>
                            )}
                        </section>

                        {/* INTERSPERSED PROMO GRAPHICS GRID */}
                        <section className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16">
                            <div className="grid md:grid-cols-2 gap-6">
                                {/* Promo Item 1 */}
                                <div className="relative rounded-2xl overflow-hidden shadow-xs group aspect-[21/10] flex flex-col justify-end p-6 md:p-8 text-white border border-slate-200">
                                    <div className="absolute inset-0 bg-cover bg-center group-hover:scale-[1.02] transition-transform duration-500" style={{ backgroundImage: `url('${carouselBanners[1]?.image || '/images/top100_banner.png'}')` }} />
                                    <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/90 via-indigo-950/20 to-transparent" />
                                    <div className="relative z-10 space-y-1.5">
                                        <span className="text-[9px] uppercase tracking-widest font-extrabold text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded border border-amber-400/20">{carouselBanners[1]?.badge || 'Hot Deal'}</span>
                                        <h3 className="text-lg md:text-xl font-bold" style={{ fontFamily: '"Libre Baskerville", serif' }}>{carouselBanners[1]?.title || 'BW Top 100 Literature'}</h3>
                                        <p className="text-[11px] text-slate-200 max-w-xs">{carouselBanners[1]?.subtitle || 'Explore standard world-class literature bundles at discounted rates.'}</p>
                                        <Link href="/?search=top 100" className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 transition-colors mt-1.5">
                                            {carouselBanners[1]?.linkText || 'Browse Top 100 Collection'} →
                                        </Link>
                                    </div>
                                </div>

                                {/* Promo Item 2 */}
                                <div className="relative rounded-2xl overflow-hidden shadow-xs group aspect-[21/10] flex flex-col justify-end p-6 md:p-8 text-white border border-slate-200">
                                    <div className="absolute inset-0 bg-cover bg-center group-hover:scale-[1.02] transition-transform duration-500" style={{ backgroundImage: `url('${carouselBanners[2]?.image || '/images/boxsets_banner.png'}')` }} />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                                    <div className="relative z-10 space-y-1.5">
                                        <span className="text-[9px] uppercase tracking-widest font-extrabold text-indigo-300 bg-indigo-400/10 px-2.5 py-0.5 rounded border border-indigo-400/20">{carouselBanners[2]?.badge || 'Collector Edition'}</span>
                                        <h3 className="text-lg md:text-xl font-bold" style={{ fontFamily: '"Libre Baskerville", serif' }}>{carouselBanners[2]?.title || 'Premium Box Sets'}</h3>
                                        <p className="text-[11px] text-slate-200 max-w-xs">{carouselBanners[2]?.subtitle || 'Complete curated author volumes and sets, styled to perfection.'}</p>
                                        <Link href="/?search=set" className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-300 hover:text-indigo-200 transition-colors mt-1.5">
                                            {carouselBanners[2]?.linkText || 'Shop Collector Volumes'} →
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* SHELF 2: NEW ARRIVALS */}
                        <section className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16 relative">
                            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                                <div className="space-y-1">
                                    <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2" style={{ fontFamily: '"Libre Baskerville", serif' }}>
                                        <Award className="h-5 w-5 text-indigo-600 fill-indigo-100" />
                                        New Arrivals & Boxsets
                                    </h2>
                                    <p className="text-xs text-slate-500 font-medium">Fresh additions to our storefront shelves.</p>
                                </div>

                                <div className="flex items-center gap-4">
                                    <Link
                                        href={route('books.index')}
                                        className="hidden sm:inline-flex items-center text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                                    >
                                        View All &rarr;
                                    </Link>
                                </div>
                            </div>

                            {newArrivals.length > 0 ? (
                                <div className="relative group/shelf">
                                    {/* Left Hover Arrow - Hidden on Mobile */}
                                    <button
                                        onClick={() => scrollShelf(newArrivalsRef, 'left')}
                                        className="absolute left-[-22px] top-1/2 -translate-y-1/2 z-20 hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-slate-250 bg-white shadow-md text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 opacity-0 group-hover/shelf:opacity-100 cursor-pointer"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>

                                    {/* Right Hover Arrow - Hidden on Mobile */}
                                    <button
                                        onClick={() => scrollShelf(newArrivalsRef, 'right')}
                                        className="absolute right-[-22px] top-1/2 -translate-y-1/2 z-20 hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-slate-250 bg-white shadow-md text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 opacity-0 group-hover/shelf:opacity-100 cursor-pointer"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>

                                    <div
                                        ref={newArrivalsRef}
                                        className="flex gap-5 overflow-x-auto no-scrollbar scroll-smooth py-2 px-1"
                                    >
                                        {newArrivals.map((book) => (
                                            <div key={book.id} className="w-[185px] sm:w-[225px] flex-shrink-0 flex flex-col">
                                                <BookCard book={book} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white border border-slate-200 rounded p-8 text-center text-xs text-slate-500">
                                    Loading recently added books...
                                </div>
                            )}
                        </section>

                        {/* SHELF 3: COZY FICTION READS */}
                        {fictionBooks.length > 0 && (
                            <section className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16 relative">
                                <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                                    <div className="space-y-1">
                                        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2" style={{ fontFamily: '"Libre Baskerville", serif' }}>
                                            <Bookmark className="h-5 w-5 text-amber-500 fill-amber-500/10" />
                                            Cozy Fiction Reads
                                        </h2>
                                        <p className="text-xs text-slate-500 font-medium">Breathtaking storytelling and narrative journeys.</p>
                                    </div>

                                </div>

                                <div className="relative group/shelf">
                                    {/* Left Hover Arrow - Hidden on Mobile */}
                                    <button
                                        onClick={() => scrollShelf(fictionRef, 'left')}
                                        className="absolute left-[-22px] top-1/2 -translate-y-1/2 z-20 hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-slate-250 bg-white shadow-md text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 opacity-0 group-hover/shelf:opacity-100 cursor-pointer"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>

                                    {/* Right Hover Arrow - Hidden on Mobile */}
                                    <button
                                        onClick={() => scrollShelf(fictionRef, 'right')}
                                        className="absolute right-[-22px] top-1/2 -translate-y-1/2 z-20 hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-slate-250 bg-white shadow-md text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 opacity-0 group-hover/shelf:opacity-100 cursor-pointer"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>

                                    <div
                                        ref={fictionRef}
                                        className="flex gap-5 overflow-x-auto no-scrollbar scroll-smooth py-2 px-1"
                                    >
                                        {fictionBooks.map((book) => (
                                            <div key={book.id} className="w-[185px] sm:w-[225px] flex-shrink-0 flex flex-col">
                                                <BookCard book={book} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* SHELF 4: ACADEMIC & NON-FICTION */}
                        {academicBooks.length > 0 && (
                            <section className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16 relative">
                                <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                                    <div className="space-y-1">
                                        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2" style={{ fontFamily: '"Libre Baskerville", serif' }}>
                                            <BookOpen className="h-5 w-5 text-teal-600 fill-teal-500/10" />
                                            Academic, Science & Non-Fiction
                                        </h2>
                                        <p className="text-xs text-slate-500 font-medium">Expand your intellectual horizons and study collections.</p>
                                    </div>

                                </div>

                                <div className="relative group/shelf">
                                    {/* Left Hover Arrow - Hidden on Mobile */}
                                    <button
                                        onClick={() => scrollShelf(academicRef, 'left')}
                                        className="absolute left-[-22px] top-1/2 -translate-y-1/2 z-20 hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-slate-250 bg-white shadow-md text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 opacity-0 group-hover/shelf:opacity-100 cursor-pointer"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>

                                    {/* Right Hover Arrow - Hidden on Mobile */}
                                    <button
                                        onClick={() => scrollShelf(academicRef, 'right')}
                                        className="absolute right-[-22px] top-1/2 -translate-y-1/2 z-20 hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-slate-250 bg-white shadow-md text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 opacity-0 group-hover/shelf:opacity-100 cursor-pointer"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>

                                    <div
                                        ref={academicRef}
                                        className="flex gap-5 overflow-x-auto no-scrollbar scroll-smooth py-2 px-1"
                                    >
                                        {academicBooks.map((book) => (
                                            <div key={book.id} className="w-[185px] sm:w-[225px] flex-shrink-0 flex flex-col">
                                                <BookCard book={book} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* ─── AUTHOR SPOTLIGHT SECTION ─── */}
                        <section className="bg-white border-y border-slate-200 py-12 md:py-16">
                            <div className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16 text-center">
                                <div className="max-w-xl mx-auto mb-10">
                                    <span className="text-[10px] tracking-[0.2em] font-extrabold text-indigo-600 uppercase">Literary Legends</span>
                                    <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1 mb-3" style={{ fontFamily: '"Libre Baskerville", serif' }}>
                                        Featured Author Spotlight
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Click on any author below to explore their hand-bound masterworks, biographies, and collection lists in our bookstore.
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-8 justify-center">
                                    {featuredAuthors.map((author, index) => (
                                        <button
                                            key={index}
                                            onClick={() => handleAuthorClick(author.name)}
                                            className="group flex flex-col items-center focus:outline-none cursor-pointer"
                                        >
                                            <div className="relative mb-4">
                                                {/* Animated Circle frame */}
                                                <div className="absolute inset-0 rounded-full border border-slate-200 group-hover:border-indigo-600 scale-[1.05] group-hover:scale-[1.12] transition-all duration-300" />
                                                <img
                                                    src={author.image}
                                                    alt={author.name}
                                                    className="h-24 w-24 rounded-full object-cover shadow-2xs group-hover:scale-105 transition-transform duration-300 filter grayscale-[20%] group-hover:grayscale-0"
                                                />
                                            </div>
                                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                                {author.name}
                                            </h4>
                                            <span className="text-[9px] text-slate-400 mt-1 group-hover:text-slate-600 italic">
                                                {author.genre}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </section>

                        {/* ─── PREMIUM LITERARY NEWSLETTER BANNER ─── */}
                        <section className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16">
                            <div className="relative rounded-3xl bg-slate-900 overflow-hidden py-12 px-6 sm:px-12 md:py-16 text-center text-white border border-slate-950">
                                {/* Accent geometric design block elements */}
                                <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-indigo-600/10 blur-3xl -mr-32 -mt-32 pointer-events-none" />
                                <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-purple-600/10 blur-3xl -ml-32 -mb-32 pointer-events-none" />

                                <div className="relative z-10 max-w-xl mx-auto space-y-4">
                                    <div className="inline-flex p-3 bg-white/10 rounded-full text-indigo-300">
                                        <Mail className="h-6 w-6" />
                                    </div>

                                    <h3 className="text-2xl sm:text-3xl font-extrabold" style={{ fontFamily: '"Libre Baskerville", serif' }}>
                                        Join the KitabiAdda Literary Club
                                    </h3>

                                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                                        Subscribers receive early access to boxset clearances, monthly literature reviews, and coupon rewards of up to ₹250.
                                    </p>

                                    {emailSubscribed ? (
                                        <div className="inline-flex items-center gap-2 bg-indigo-950/80 border border-indigo-500/40 rounded-xl px-6 py-4 mt-6 animate-in fade-in zoom-in-95 duration-300">
                                            <CheckCircle className="h-5 w-5 text-emerald-400" />
                                            <span className="text-xs font-bold text-slate-200">Welcome to the Club! Check your inbox for your sign-up reward code.</span>
                                        </div>
                                    ) : (
                                        <form onSubmit={handleSubscribeSubmit} className="flex flex-col sm:flex-row gap-3 pt-4 max-w-md mx-auto">
                                            <input
                                                type="email"
                                                required
                                                placeholder="Enter your literary club email..."
                                                value={emailInput}
                                                onChange={(e) => setEmailInput(e.target.value)}
                                                className="flex-grow px-5 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-slate-400 text-xs focus:bg-white/15 focus:border-white focus:outline-hidden transition-all duration-200"
                                            />
                                            <button
                                                type="submit"
                                                className="bg-indigo-600 hover:bg-indigo-500 px-6 py-3 rounded-lg text-xs font-bold text-white transition-all shadow-xs shrink-0 cursor-pointer"
                                            >
                                                Subscribe Now
                                            </button>
                                        </form>
                                    )}
                                </div>
                            </div>
                        </section>

                    </div>
                </>
            )}
        </div>
    );
};

Home.layout = AppLayout;

export default Home;
