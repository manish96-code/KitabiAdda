import React, { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';

export default function WishlistButton({
    bookId,
    className = 'p-1.5 rounded-full bg-white/90 backdrop-blur-xs shadow-xs hover:bg-white transition-all duration-200 cursor-pointer',
    iconClassName = 'h-4.5 w-4.5',
    stopPropagation = true,
}) {
    const { auth } = usePage().props;
    const isWishlisted = auth?.wishlist_book_ids?.includes(bookId) || false;
    const [localIsWishlisted, setLocalIsWishlisted] = useState(isWishlisted);

    useEffect(() => {
        setLocalIsWishlisted(isWishlisted);
    }, [isWishlisted]);

    const handleToggle = (e) => {
        if (stopPropagation) {
            e.preventDefault();
            e.stopPropagation();
        }

        if (!auth?.user) {
            toast.error('Please login to manage your wishlist');
            router.get(route('customer.login'));
            return;
        }
        setLocalIsWishlisted(prev => !prev);
        router.post(route('customer.wishlist.toggle', { book: bookId }), {}, {
            preserveScroll: true,
            onError: () => {
                setLocalIsWishlisted(isWishlisted);
                toast.error('Failed to update wishlist');
            }
        });
    };

    return (
        <button
            onClick={handleToggle}
            className={className}
            type="button"
            aria-label={localIsWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
            <Heart
                className={`transition-all duration-200 transform active:scale-125 ${
                    localIsWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-600 hover:text-rose-500'
                } ${iconClassName}`}
                stroke="currentColor"
                strokeWidth={2}
            />
        </button>
    );
}
