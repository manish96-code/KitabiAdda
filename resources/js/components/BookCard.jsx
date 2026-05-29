import React from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { BookOpen, Heart } from 'lucide-react';
import DiscountBadge from '@/components/DiscountBadge';
import toast from 'react-hot-toast';

export default function BookCard({ book, ...individualProps }) {
    const b = book || individualProps;
    const {
        id, title = 'Untitled Book', author = 'Unknown Author',
        selling_price = 0, mrp = 0, images = [], image_path,
        category_name
    } = b;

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

    const { auth } = usePage().props;
    const isWishlisted = auth?.wishlist_book_ids?.includes(id) || false;

    const handleWishlistToggle = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!auth?.user) {
            toast.error('Please login to manage your wishlist');
            router.get('/customer/login');
            return;
        }
        router.post(`/wishlist/${id}/toggle`, {}, {
            preserveScroll: true,
        });
    };

    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR', maximumFractionDigits: 0,
        }).format(value);

    return (
        <Link
            href={`/books/${id}`}
            className="group relative flex flex-col bg-white rounded-xl border border-border hover:border-primary/50 overflow-hidden shadow-xs hover:shadow-sm transition-all duration-300 hover:-translate-y-1"
        >
            {/* ── Cover Image Area ── */}
            <div className="relative aspect-[4/5] bg-slate-50 flex items-center justify-center p-6 overflow-hidden">
                {/* Wishlist Button */}
                <button
                    onClick={handleWishlistToggle}
                    className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/90 backdrop-blur-xs shadow-xs hover:bg-white transition-all duration-200 cursor-pointer"
                    aria-label={isWishlisted ? 'In wishlist' : 'Add to wishlist'}
                >
                    <Heart
                        className={`h-4.5 w-4.5 transition-colors ${
                            isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-600 hover:text-rose-500'
                        }`}
                        stroke="currentColor"
                        strokeWidth={2}
                    />
                </button>

                {/* Discount Badge */}
                <div className="absolute top-4 left-4 z-10">
                    <DiscountBadge
                        mrp={mrp}
                        sellingPrice={selling_price}
                        className="px-2 py-0.5 rounded-md text-[10px]"
                    />
                </div>

                {/* Book Cover */}
                {activeImage ? (
                    <img
                        src={activeImage}
                        alt={title}
                        className="h-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-slate-300">
                        <BookOpen className="h-10 w-10 mb-2 stroke-[1.5]" />
                        <span className="text-xs">No Cover</span>
                    </div>
                )}
            </div>

            {/* ── Book Info ── */}
            <div className="p-4 flex flex-col flex-grow">
                {categoryName && (
                    <span className="text-[9px] tracking-[0.12em] font-bold text-secondary/70 mb-1 uppercase">
                        {categoryName}
                    </span>
                )}

                <h3
                    className="text-sm font-semibold text-foreground mb-0.5 leading-snug line-clamp-2 group-hover:text-primary transition-colors"
                    style={{ fontFamily: '"Libre Baskerville", "Georgia", serif' }}
                >
                    {title}
                </h3>

                <p className="text-[11px] text-secondary mt-0.5 mb-3 italic">
                    by {author}
                </p>

                <div className="mt-auto flex items-baseline gap-1.5">
                    <span className="text-sm font-bold text-foreground">
                        {formatCurrency(selling_price)}
                    </span>
                    {mrp > selling_price && (
                        <span className="text-[11px] text-secondary/60 line-through">
                            {formatCurrency(mrp)}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}
