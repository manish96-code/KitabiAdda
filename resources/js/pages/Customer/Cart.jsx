import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { 
    Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, 
    ShieldCheck, Truck, Percent, Bookmark, Heart, 
    ShoppingCart
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import toast from 'react-hot-toast';
import { formatCurrency, getImageUrl } from '../../utils/helpers';
import CouponCard from '@/components/CouponCard';

export default function Cart({ cart = [], coupon = null, summary = {}, errors = {}, wishlist = [] }) {
    const { settings } = usePage().props;
    const comboDiscountPercent = settings?.combo_discount !== undefined ? Number(settings.combo_discount) : 10;

    const {
        subtotal = 0,
        mrpTotal = 0,
        discount = 0,
        couponDiscount = 0,
        comboDiscount = 0,
        shipping = 0,
        total = 0
    } = summary;

    const [couponCode, setCouponCode] = useState('');


    const handleUpdateQuantity = (bookId, currentQty, delta, maxStock) => {
        const newQty = currentQty + delta;
        if (newQty < 1 || newQty > maxStock || newQty > 5) return;

        router.post(route('customer.cart.update', { book: bookId }), {
            quantity: newQty
        }, {
            preserveScroll: true,
        });
    };

    const handleRemove = (bookId) => {
        router.post(route('customer.cart.remove', { book: bookId }), {}, {
            preserveScroll: true,
        });
    };

    const handleSaveForLater = (bookId) => {
        // Add to wishlist
        router.post(route('customer.wishlist.toggle', { book: bookId }), {}, {
            preserveScroll: true,
            onSuccess: () => {
                // Remove from cart
                router.post(route('customer.cart.remove', { book: bookId }), {}, {
                    preserveScroll: true,
                });
            }
        });
    };

    const handleMoveToCart = (bookId) => {
        // Add to cart
        router.post(route('customer.cart.add', { book: bookId }), {}, {
            preserveScroll: true,
            onSuccess: () => {
                // Remove from wishlist
                router.post(route('customer.wishlist.toggle', { book: bookId }), {}, {
                    preserveScroll: true,
                });
            }
        });
    };

    const handleRemoveFromSaved = (bookId) => {
        router.post(route('customer.wishlist.toggle', { book: bookId }), {}, {
            preserveScroll: true,
        });
    };

    const handleApplyCoupon = (e) => {
        e.preventDefault();
        if (!couponCode.trim()) return;

        router.post(route('customer.cart.coupon.apply'), {
            coupon_code: couponCode
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setCouponCode('');
            }
        });
    };

    const handleRemoveCoupon = () => {
        router.post(route('customer.cart.coupon.remove'), {}, {
            preserveScroll: true,
        });
    };

    return (
        <div className="min-h-screen bg-[#fcfbf7] py-10 sm:py-16 paper-grain">
            <Head title="Shopping Cart - KitabiAdda" />

            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                {/* PAGE HEADER */}
                <div className="space-y-1 mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight font-serif">
                        Shopping Cart
                    </h1>
                    {cart.length > 0 ? (
                        <p className="text-xs sm:text-sm text-slate-500 font-medium">
                            You have {cart.length} {cart.length === 1 ? 'item' : 'items'} in your collection. Ready for your next adventure?
                        </p>
                    ) : (
                        <p className="text-xs sm:text-sm text-slate-505 font-medium">
                            Your cart is empty. Explore our catalog to find your next adventure.
                        </p>
                    )}
                </div>

                {cart.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                        {/* LEFT COLUMN: CART ITEMS */}
                        <div className="lg:col-span-2 space-y-5">
                            {cart.map((item) => {
                                const resolvedImages = item.book.images && item.book.images.length > 0
                                    ? item.book.images
                                    : (item.book.image_path ? [{ image_path: item.book.image_path, is_cover: true }] : []);
                                const coverImage = resolvedImages.find((img) => img.is_cover) || resolvedImages[0];
                                const activeImage = getImageUrl(coverImage);
                                const itemDiscountPercent = item.book.mrp && item.book.selling_price && item.book.mrp > item.book.selling_price
                                    ? Math.round(((item.book.mrp - item.book.selling_price) / item.book.mrp) * 100)
                                    : 0;

                                return (
                                    <div
                                        key={item.book.id}
                                        className="bg-white rounded-2xl border border-slate-200 p-5 flex gap-5 items-start shadow-2xs hover:shadow-xs transition-all duration-300"
                                    >
                                        {/* Cover Image Container */}
                                        <div className="h-28 w-20 sm:h-32 sm:w-24 shrink-0 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-2 shadow-sm">
                                            {activeImage ? (
                                                <img
                                                    src={activeImage}
                                                    alt={item.book.title}
                                                    className="max-h-full max-w-full object-contain"
                                                />
                                            ) : (
                                                <ShoppingBag className="h-8 w-8 text-slate-300" />
                                            )}
                                        </div>

                                        {/* Product Details & Actions */}
                                        <div className="flex-1 min-w-0 flex flex-col justify-between h-28 sm:h-32">
                                            <div>
                                                <span className="text-[9px] font-black text-indigo-600 tracking-wider uppercase">
                                                    {item.book.category?.name || 'Book'}
                                                </span>
                                                <Link
                                                    href={`/books/${item.book.id}`}
                                                    className="block font-bold text-slate-800 text-sm sm:text-base hover:text-indigo-600 transition-colors truncate font-serif"
                                                >
                                                    {item.book.title}
                                                </Link>
                                                <p className="text-[11px] text-slate-400 font-semibold">by <span className="capitalize">{item.book.author}</span></p>
                                            </div>

                                            {/* Quantity and Actions */}
                                            <div className="flex items-center justify-between mt-auto">
                                                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg p-1">
                                                    <button
                                                        onClick={() => handleUpdateQuantity(item.book.id, item.quantity, -1, item.book.stock)}
                                                        className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-white text-slate-500 hover:text-slate-900 transition-all cursor-pointer disabled:opacity-40"
                                                        disabled={item.quantity <= 1}
                                                    >
                                                        <Minus className="h-3 w-3" />
                                                    </button>
                                                    <span className="w-6 text-center text-xs font-bold text-slate-800">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => handleUpdateQuantity(item.book.id, item.quantity, 1, item.book.stock)}
                                                        className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-white text-slate-500 hover:text-slate-900 transition-all cursor-pointer disabled:opacity-40"
                                                        disabled={item.quantity >= 5 || item.quantity >= item.book.stock}
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                    </button>
                                                </div>

                                                <div className="flex items-center gap-4 text-xs font-bold">
                                                    <button
                                                        onClick={() => handleSaveForLater(item.book.id)}
                                                        className="inline-flex items-center gap-1 text-slate-405 hover:text-indigo-600 transition cursor-pointer"
                                                    >
                                                        <Bookmark className="h-3.5 w-3.5" />
                                                        <span className="text-[10px] tracking-wide uppercase font-bold">Save for later</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleRemove(item.book.id)}
                                                        className="inline-flex items-center gap-1 text-slate-405 hover:text-rose-600 transition cursor-pointer"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        <span className="text-[10px] tracking-wide uppercase font-bold">Remove</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Price block on top right */}
                                        <div className="text-right shrink-0">
                                            <span className="text-sm sm:text-base font-bold text-slate-900 font-serif">
                                                {formatCurrency(item.book.selling_price)}
                                            </span>
                                            {item.book.mrp > item.book.selling_price && (
                                                <div className="flex flex-col items-end mt-0.5">
                                                    <span className="text-[10px] text-slate-400 line-through">
                                                        {formatCurrency(item.book.mrp)}
                                                    </span>
                                                    <span className="inline-block bg-indigo-50 border border-indigo-100 text-indigo-700 text-[9px] font-extrabold px-1.5 py-0.5 rounded mt-1">
                                                        {itemDiscountPercent}% OFF
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* RIGHT COLUMN: ORDER SUMMARY */}
                        <div className="lg:col-span-1 space-y-6">
                            {/* COUPON CARD */}
                            <CouponCard
                                coupon={coupon}
                                couponDiscount={couponDiscount}
                                errors={errors}
                            />

                            {/* ORDER SUMMARY CARD */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-2xs">
                                <h3 className="font-bold text-slate-900 text-base font-serif">Order Summary</h3>

                                <div className="space-y-4 text-xs font-semibold">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400 font-medium">Price ({cart.length} {cart.length === 1 ? 'item' : 'items'})</span>
                                        <span className="text-slate-800 font-bold">{formatCurrency(mrpTotal)}</span>
                                    </div>
                                    {mrpTotal > subtotal && (
                                        <div className="flex justify-between text-sm text-emerald-600 font-bold">
                                            <span>Discount</span>
                                            <span>-{formatCurrency(mrpTotal - subtotal)}</span>
                                        </div>
                                    )}
                                    {couponDiscount > 0 && (
                                        <div className="flex justify-between text-sm text-emerald-600 font-bold">
                                            <span className="flex items-center gap-1">
                                                <Percent className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
                                                Coupon Discount ({coupon.code})
                                            </span>
                                            <span>-{formatCurrency(couponDiscount)}</span>
                                        </div>
                                    )}
                                    {comboDiscount > 0 && (
                                        <div className="flex justify-between text-sm text-emerald-600 font-bold">
                                            <span className="flex items-center gap-1">
                                                <Percent className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
                                                Combo Discount ({comboDiscountPercent}%)
                                            </span>
                                            <span>-{formatCurrency(comboDiscount)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400 font-medium">Shipping Charges</span>
                                        <span className={`font-bold ${shipping === 0 ? 'text-emerald-605' : 'text-slate-800'}`}>
                                            {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                                        </span>
                                    </div>

                                    {shipping > 0 && (
                                        <div className="bg-primary/5 rounded p-3 border border-primary/10 flex items-start gap-2.5">
                                            <Truck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                                            <p className="text-[11px] text-primary/95 font-medium leading-relaxed">
                                                Add items worth <span className="font-extrabold">{formatCurrency(499 - subtotal)}</span> more to qualify for <span className="font-extrabold">FREE Shipping</span>!
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="border-t border-slate-100 pt-4">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <span className="text-sm font-bold text-slate-909">Total Amount</span>
                                        <span className="text-3xl font-black text-slate-905 tracking-tight font-serif">
                                            {formatCurrency(total)}
                                        </span>
                                    </div>
                                    <div className="flex justify-end">
                                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">
                                            Save {formatCurrency(mrpTotal - total)} Total
                                        </span>
                                    </div>
                                </div>

                                <button
                                    onClick={() => router.visit(route('customer.checkout'))}
                                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition shadow-xs cursor-pointer"
                                >
                                    <span>PROCEED TO CHECKOUT</span>
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                                
                                <p className="text-[10px] text-center text-slate-400 font-semibold leading-relaxed">
                                    Secured with 256-bit SSL encryption
                                </p>

                                {/* CLUB FREE SHIPPING PROMO */}
                                <div className="border border-indigo-100 bg-indigo-50/20 rounded-xl p-4 flex gap-3 items-start">
                                    <Truck className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                                    <div className="space-y-1 text-[11px] font-semibold text-slate-600 leading-tight">
                                        <p className="text-slate-800 font-bold">Free Express Shipping for Club Members</p>
                                        <p className="text-[10px] text-slate-400">Join KitabiAdda Literary Club</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* EMPTY STATE */
                    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white rounded-2xl border border-slate-200 space-y-6 max-w-2xl mx-auto shadow-2xs">
                        <div className="h-16 w-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 shadow-3xs">
                            <ShoppingBag className="h-8 w-8" />
                        </div>

                        <div className="space-y-1.5 max-w-sm">
                            <h3 className="text-lg font-bold text-slate-800 font-serif">Your Cart is Empty</h3>
                            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                                Look like you haven't added anything to your cart yet. Explore our library catalog to find your next adventure.
                            </p>
                        </div>

                        <Link
                            href="/"
                            className="inline-flex h-10 px-6 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition cursor-pointer shadow-xs"
                        >
                            <span>Start Exploring Catalog</span>
                        </Link>
                    </div>
                )}

                {/* SAVED FOR LATER SECTION */}
                {wishlist.length > 0 && (
                    <div className="border-t border-slate-200/80 pt-12 mt-16 space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Bookmark className="h-5 w-5 text-indigo-600 fill-indigo-600/15" />
                                <h2 className="text-xl font-bold text-slate-900 font-serif">Saved for Later</h2>
                            </div>
                            <Link href="/wishlist" className="text-xs font-bold text-indigo-600 hover:underline">
                                VIEW ALL SAVED
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {wishlist.map((book) => {
                                const resolvedImages = book.images && book.images.length > 0
                                    ? book.images
                                    : (book.image_path ? [{ image_path: book.image_path, is_cover: true }] : []);
                                const coverImage = resolvedImages.find((img) => img.is_cover) || resolvedImages[0];
                                const activeImage = getImageUrl(coverImage);
                                const itemDiscountPercent = book.mrp && book.selling_price && book.mrp > book.selling_price
                                    ? Math.round(((book.mrp - book.selling_price) / book.mrp) * 100)
                                    : 0;

                                return (
                                    <div
                                        key={book.id}
                                        className="bg-white rounded-2xl border border-slate-200 p-5 flex gap-5 items-center shadow-2xs hover:shadow-xs transition-all duration-300"
                                    >
                                        {/* Cover Image */}
                                        <div className="h-24 w-16 shrink-0 rounded bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-1.5 shadow-sm">
                                            {activeImage ? (
                                                <img src={activeImage} alt={book.title} className="max-h-full max-w-full object-contain" />
                                            ) : (
                                                <ShoppingBag className="h-5 w-5 text-slate-300" />
                                            )}
                                        </div>

                                        {/* Details */}
                                        <div className="flex-1 min-w-0 space-y-1">
                                            <span className="text-[8px] uppercase tracking-widest font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                                                {book.category?.name || 'Book'}
                                            </span>
                                            <h4 className="font-bold text-slate-800 text-sm truncate font-serif">
                                                {book.title}
                                            </h4>
                                            <p className="text-[10px] text-slate-400 font-semibold">by <span className="capitalize">{book.author}</span></p>

                                            <div className="flex items-center gap-2 pt-1">
                                                <span className="text-xs font-bold text-slate-900">{formatCurrency(book.selling_price)}</span>
                                                {book.mrp > book.selling_price && (
                                                    <>
                                                        <span className="text-[10px] text-slate-405 line-through">{formatCurrency(book.mrp)}</span>
                                                        <span className="text-[9px] font-extrabold text-orange-655">{itemDiscountPercent}% OFF</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* Actions on right */}
                                        <div className="flex flex-col items-end gap-3 shrink-0">
                                            <button
                                                onClick={() => handleMoveToCart(book.id)}
                                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-black hover:bg-slate-800 text-white text-[10px] font-bold transition cursor-pointer"
                                            >
                                                <ShoppingCart className="h-3.5 w-3.5" />
                                                <span>MOVE TO CART</span>
                                            </button>
                                            <button
                                                onClick={() => handleRemoveFromSaved(book.id)}
                                                className="text-[10px] font-bold text-slate-400 hover:text-rose-600 transition cursor-pointer"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

Cart.layout = (page) => <AppLayout children={page} />;
