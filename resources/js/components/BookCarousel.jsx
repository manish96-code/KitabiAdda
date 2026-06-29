import React, { useRef } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import BookCard from '@/components/BookCard';

export default function BookCarousel({
    books = [],
    title = '',
    subtitle = '',
    icon = null,
    viewAllLink = null,
    cardAlign = 'center',
    containerMaxWidth = 'max-w-6xl',
    className = ''
}) {
    const scrollRef = useRef(null);

    if (!books || books.length === 0) return null;

    const scroll = (direction) => {
        if (scrollRef.current) {
            const { scrollLeft, clientWidth } = scrollRef.current;
            // Scroll by 75% of container width or a default amount
            const offset = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
            scrollRef.current.scrollTo({ left: scrollLeft + offset, behavior: 'smooth' });
        }
    };

    return (
        <section className={`${containerMaxWidth} mx-auto px-4 sm:px-8 md:px-16 relative ${className}`}>
            {/* Header section */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                <div className="space-y-1">
                    <h2
                        className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2"
                        style={{ fontFamily: '"Libre Baskerville", serif' }}
                    >
                        {icon}
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="text-xs text-slate-500 font-medium">
                            {subtitle}
                        </p>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    {viewAllLink && (
                        <Link
                            href={viewAllLink}
                            className="hidden sm:inline-flex items-center text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                        >
                            View All &rarr;
                        </Link>
                    )}
                </div>
            </div>

            {/* Slider / Carousel Container */}
            <div className="relative group/shelf">
                {/* Hover style scroll buttons */}
                <button
                    onClick={() => scroll('left')}
                    className="absolute left-[-22px] top-1/2 -translate-y-1/2 z-20 hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-slate-250 bg-white shadow-md text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 opacity-0 group-hover/shelf:opacity-100 cursor-pointer"
                >
                    <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                    onClick={() => scroll('right')}
                    className="absolute right-[-22px] top-1/2 -translate-y-1/2 z-20 hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-slate-250 bg-white shadow-md text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 opacity-0 group-hover/shelf:opacity-100 cursor-pointer"
                >
                    <ChevronRight className="h-5 w-5" />
                </button>

                {/* Horizontal Scroll List */}
                <div
                    ref={scrollRef}
                    className="flex gap-5 overflow-x-auto no-scrollbar scroll-smooth py-2 px-1"
                >
                    {books.map((book) => (
                        <div key={book.id} className="w-[185px] sm:w-[225px] flex-shrink-0 flex flex-col">
                            <BookCard book={book} align={cardAlign} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
