import React, { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { BookOpen } from 'lucide-react';
import DiscountBadge from '@/components/DiscountBadge';
import WishlistButton from '@/components/WishlistButton';

export default function BookCard({ book, align = 'center', ...individualProps }) {
    const [startLoading, setStartLoading] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    // Defer image loading — text renders first, then image starts downloading after 150ms
    useEffect(() => {
        const timer = setTimeout(() => setStartLoading(true), 150);
        return () => clearTimeout(timer);
    }, []);
    const b = book || individualProps;
    const {
        id, title = 'Untitled Book', author = 'Unknown Author',
        selling_price = 0, mrp = 0, images = [], image_path,
        category_name, slug
    } = b;

    const authorName = typeof author === 'object' && author !== null ? (author.name || 'Unknown Author') : (author || 'Unknown Author');

    const categoryName = category_name || b.category?.name;

    const getImageUrl = (img) => {
        if (!img) return null;
        const path = typeof img === 'string' ? img : img.image_path;
        if (!path) return null;
        if (path.startsWith('http')) return path;
        if (path.startsWith('/storage/')) return path;
        if (path.startsWith('storage/')) return `/${path}`;
        return `/storage/${path}`;
    };

    const resolvedImages = images.length > 0
        ? images
        : (image_path ? [{ image_path, is_cover: true }] : []);

    const coverImage = resolvedImages.find((img) => img.is_cover) || resolvedImages[0];
    const activeImage = getImageUrl(coverImage);

    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR', maximumFractionDigits: 0,
        }).format(value);

    return (
        <div className="group relative flex flex-col bg-white rounded-lg border border-slate-200/80 hover:border-primary/50 overflow-hidden transition-all duration-300 shadow-2xs hover:shadow-xs w-full min-w-0 h-full">
            {/* ── Cover Image Area ── */}
            <div className="relative aspect-[3/4] bg-slate-50 overflow-hidden">
                {/* Discount Badge */}
                <div className="absolute top-3 left-3 z-10">
                    <DiscountBadge
                        mrp={mrp}
                        sellingPrice={selling_price}
                        className="px-2 py-0.5 rounded-md text-[10px] bg-primary text-white"
                    />
                </div>

                {/* Book Cover with Progressive Loading */}
                {activeImage ? (
                    <>
                        {/* Skeleton placeholder while image loads */}
                        {!imageLoaded && (
                            <div className="absolute inset-0 animate-pulse bg-slate-100 flex items-center justify-center">
                                <BookOpen className="h-8 w-8 text-slate-200 stroke-[1.5]" />
                            </div>
                        )}
                        
                        {startLoading && (
                            <img
                                src={activeImage}
                                alt={title}
                                onLoad={() => setImageLoaded(true)}
                                className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                            />
                        )}
                    </>
                ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center bg-slate-100 text-slate-300">
                        <BookOpen className="h-10 w-10 mb-2 stroke-[1.5]" />
                        <span className="text-xs">No Cover</span>
                    </div>
                )}
            </div>

            {/* ── Book Info ── */}
            <div className={`p-4 flex flex-col flex-grow min-w-0 ${align === 'left' ? 'text-left' : 'text-center'}`}>
                {categoryName && (
                    <span className={`text-[9px] tracking-[0.12em] font-bold mb-1 uppercase block truncate ${align === 'left' ? 'text-primary' : 'text-slate-400'}`}>
                        {categoryName}
                    </span>
                )}

                <h3
                    className="text-sm font-bold text-slate-800 mb-0.5 leading-snug line-clamp-1 group-hover:text-primary transition-colors first-letter:uppercase"
                    style={{ fontFamily: '"Libre Baskerville", "Georgia", serif' }}
                >
                    {title}
                </h3>

                <p className="text-[11px] text-slate-400 mt-0.5 mb-3 italic capitalize">
                    by {authorName}
                </p>

                <div className={`mt-auto flex items-baseline gap-1.5 ${align === 'left' ? 'justify-start' : 'justify-center'}`}>
                    <span className="text-sm font-bold text-slate-800">
                        {formatCurrency(selling_price)}
                    </span>
                    {mrp > selling_price && (
                        <span className="text-[11px] text-slate-400 line-through">
                            {formatCurrency(mrp)}
                        </span>
                    )}
                </div>
            </div>

            {/* ── Link Overlay ── */}
            <Link
                href={slug ? `/books/${id}-${slug}` : `/books/${id}`}
                className="absolute inset-0 z-10"
                aria-label={title}
            />

            {/* ── Wishlist Button ── */}
            <div className="absolute top-3 right-3 z-20">
                <WishlistButton
                    bookId={id}
                    className="p-1.5 rounded-full bg-white/90 backdrop-blur-xs hover:bg-white shadow-sm transition-all duration-200 cursor-pointer"
                />
            </div>
        </div>
    );
}
