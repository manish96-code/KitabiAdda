import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    Flame, ArrowRight, ChevronDown, ChevronLeft, ChevronRight,
    Sparkles, Percent, Coins, BookOpenCheck
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import BookCard from '@/components/BookCard';

const Home = ({ books = [], categories = [], search = '', banners = [] }) => {
    const { appName } = usePage().props;
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // Carousel state & auto-play
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

    const defaultSlides = [
        {
            id: 'default-1',
            badge: "Welcome to KitabiAdda",
            title: "Find Your Next Favorite Story Here",
            description: "Explore thousands of verified pre-loved books, academic textbooks, classics, and engineering guides at India's largest Bookstore Hub.",
            btnText: "Browse Collection",
            btnLink: "#featured-books",
            gradient: "from-emerald-600 to-teal-500",
            icon: Sparkles,
        },
        {
            id: 'default-2',
            badge: "Mega Second-hand Sale",
            title: "Pre-loved Classics & Textbooks Up to 60% Off",
            description: "Verified listing quality check by experts. Budget-friendly reading has never been this simple. Find textbooks, novels, and non-fiction easily.",
            btnText: "Explore Deals",
            btnLink: "#featured-books",
            gradient: "from-indigo-600 to-violet-500",
            icon: Percent,
        },
        {
            id: 'default-3',
            badge: "Earn Money from Old Books",
            title: "Turn Your Bookshelf into Extra Income",
            description: "Don't let your pre-loved books gather dust! Register as a seller in 2 minutes, list your collection, and start earning instantly.",
            btnText: "Start Selling",
            btnLink: route('seller.register'),
            gradient: "from-amber-500 to-rose-500",
            icon: Coins,
        }
    ];

    const activeSlides = banners.length > 0 ? banners : defaultSlides;

    useEffect(() => {
        if (isHovered) return;
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % activeSlides.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [isHovered, activeSlides.length]);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % activeSlides.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
    };

    // Filter books locally by selected category
    const filteredBooks = selectedCategoryId
        ? books.filter(book => book.category?.id === selectedCategoryId)
        : books;

    return (
        <div className="min-h-screen bg-background pb-16">
            <Head title="Welcome to Bookstore Hub - KitabiAdda" />

            {/* ─── HERO SECTION: BANNER CAROUSEL ─── */}
            <section
                className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16 mt-6 relative"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <div className="relative h-[280px] sm:h-[320px] md:h-[360px] w-full overflow-hidden rounded-2xl shadow-lg border border-slate-100 bg-slate-900">
                    {activeSlides.map((slide, idx) => {
                        const Icon = slide.icon || Sparkles;
                        const isActive = idx === currentSlide;
                        const hasImage = !!slide.image_url;
                        return (
                            <div
                                key={slide.id}
                                className={`absolute inset-0 flex items-center p-6 sm:p-12 md:p-16 transition-all duration-700 ease-in-out bg-cover bg-center ${
                                    hasImage ? '' : `bg-gradient-to-r ${slide.gradient}`
                                } ${
                                    isActive ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'
                                }`}
                                style={hasImage ? { backgroundImage: `url(${slide.image_url})` } : {}}
                            >
                                {hasImage && (
                                    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[0.5px] z-0" />
                                )}

                                <div className="max-w-2xl space-y-3 sm:space-y-4 relative z-10 text-white">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-[10px] sm:text-xs font-bold uppercase tracking-wider">
                                        <Icon className="h-3 w-3 sm:h-4 sm:w-4" />
                                        {slide.badge}
                                    </span>
                                    <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight" style={{ fontFamily: '"Outfit", "Inter", sans-serif' }}>
                                        {slide.title}
                                    </h1>
                                    <p className="text-xs sm:text-sm md:text-base text-white/90 leading-relaxed font-medium max-w-xl">
                                        {slide.description}
                                    </p>
                                    <div className="pt-2">
                                        {(slide.btnLink || '').startsWith('#') ? (
                                            <a
                                                href={slide.btnLink || '#featured-books'}
                                                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-slate-900 shadow-sm hover:bg-slate-50 transition-all active:scale-98"
                                            >
                                                <span>{slide.btnText || 'Browse'}</span>
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </a>
                                        ) : (
                                            <Link
                                                href={slide.btnLink || '#featured-books'}
                                                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-slate-900 shadow-sm hover:bg-slate-50 transition-all active:scale-98"
                                            >
                                                <span>{slide.btnText || 'Browse'}</span>
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {/* Navigation Arrows */}
                    {activeSlides.length > 1 && (
                        <>
                            <button
                                onClick={prevSlide}
                                className="absolute left-4 top-1/2 -translate-y-1/2 h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-black/20 hover:bg-black/35 backdrop-blur-xs text-white flex items-center justify-center transition-colors focus:outline-none cursor-pointer z-20"
                                aria-label="Previous Slide"
                            >
                                <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                            </button>
                            <button
                                onClick={nextSlide}
                                className="absolute right-4 top-1/2 -translate-y-1/2 h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-black/20 hover:bg-black/35 backdrop-blur-xs text-white flex items-center justify-center transition-colors focus:outline-none cursor-pointer z-20"
                                aria-label="Next Slide"
                            >
                                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                            </button>
                        </>
                    )}

                    {/* Bottom Indicator Dots */}
                    {activeSlides.length > 1 && (
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
                            {activeSlides.map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setCurrentSlide(idx)}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${
                                        idx === currentSlide ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/85'
                                    }`}
                                    aria-label={`Go to slide ${idx + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* FEATURED BOOKS SECTION */}
            <section id="featured-books" className="max-w-6xl mx-auto px-4 sm:px-8 md:px-16 mt-4">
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
                                <div className="absolute right-0 mt-2 w-48 bg-white border border-border rounded py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-100">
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
                    <div className="bg-white border border-border rounded p-12 text-center">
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
