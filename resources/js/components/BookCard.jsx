import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { BookOpen, ArrowRight, Heart } from 'lucide-react';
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
    const [isHovered, setIsHovered] = useState(false);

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
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="group relative flex flex-col bg-white rounded-2xl overflow-hidden ring-1 ring-slate-200 hover:ring-primary/45 hover:shadow-xl hover:shadow-primary/20 transition-all duration-300 hover:-translate-y-1"
        >
            {/* Image */}
            <div className="relative aspect-[3/4] bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
                {activeImage ? (
                    <img
                        src={activeImage}
                        alt={title}
                        className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-110"
                    />
                ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-slate-300">
                        <BookOpen className="h-10 w-10 mb-2" />
                        <span className="text-xs">No Cover</span>
                    </div>
                )}

                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    <DiscountBadge
                        mrp={mrp}
                        sellingPrice={selling_price}
                        className="px-2 py-0.5 rounded-md text-[10px]"
                    />
                </div>

                {/* Wishlist */}
                <button
                    onClick={handleWishlistToggle}
                    className={`absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm transition-all ${
                        isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
                    }`}
                >
                    <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
                </button>
            </div>

            {/* Info */}
            <div className="flex flex-col flex-1 p-4 gap-3">
                <div className="flex-1">
                    {categoryName && (
                        <p className="text-[10px] font-bold uppercase tracking-wider text-primary mb-1">
                            {categoryName}
                        </p>
                    )}
                    <h3 className="text-sm font-semibold text-slate-900 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                        {title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">by {author}</p>
                </div>

                <div className="flex items-end justify-between pt-2 border-t border-slate-100">
                    <div>
                        <p className="text-base font-bold text-slate-900">
                            {formatCurrency(selling_price)}
                        </p>
                        {mrp > selling_price && (
                            <p className="text-xs text-slate-400 line-through">
                                {formatCurrency(mrp)}
                            </p>
                        )}
                    </div>
                    <div className="h-9 w-9 rounded-full bg-slate-900 text-white flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all">
                        <ArrowRight className="h-4 w-4" />
                    </div>
                </div>
            </div>
        </Link>
    );
}
