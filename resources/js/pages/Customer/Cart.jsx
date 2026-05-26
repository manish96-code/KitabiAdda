import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, ShieldCheck, Truck, Percent } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import toast from 'react-hot-toast';

export default function Cart({ cart = [], coupon = null, summary = {}, errors = {} }) {
    const [couponCode, setCouponCode] = React.useState('');
    
    const {
        subtotal = 0,
        mrpTotal = 0,
        discount = 0,
        couponDiscount = 0,
        shipping = 0,
        total = 0
    } = summary;

    const getImageUrl = (img) => {
        if (!img) return null;
        const path = typeof img === 'string' ? img : img.image_path;
        if (!path) return null;
        if (path.startsWith('http')) return path;
        if (path.startsWith('/storage/')) return path;
        if (path.startsWith('storage/')) return `/${path}`;
        return `/storage/${path}`;
    };

    const handleUpdateQuantity = (bookId, currentQty, delta, maxStock) => {
        const newQty = currentQty + delta;
        if (newQty < 1 || newQty > maxStock) return;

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

    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR', maximumFractionDigits: 0,
        }).format(value);

    return (
        <div className="min-h-screen bg-slate-50/50 py-10 sm:py-16">
            <Head title="My Shopping Cart - KitabiAdda" />

            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                {/* PAGE HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 mb-10 gap-4">
                    <div className="space-y-1.5">
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                            <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-sm">
                                <ShoppingBag className="h-5 w-5" />
                            </div>
                            My Shopping Cart
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 font-medium">
                            Review your selected items and proceed to a secure checkout.
                        </p>
                    </div>
                    {cart.length > 0 && (
                        <div className="inline-flex h-9 px-4 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-xs">
                            {cart.length} {cart.length === 1 ? 'Item' : 'Items'} Selected
                        </div>
                    )}
                </div>

                {cart.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                        {/* LEFT COLUMN: CART ITEMS */}
                        <div className="lg:col-span-2 space-y-4">
                            {cart.map((item) => {
                                const resolvedImages = item.book.images && item.book.images.length > 0
                                    ? item.book.images
                                    : (item.book.image_path ? [{ image_path: item.book.image_path, is_cover: true }] : []);
                                const coverImage = resolvedImages.find((img) => img.is_cover) || resolvedImages[0];
                                const activeImage = getImageUrl(coverImage);

                                return (
                                    <div 
                                        key={item.book.id} 
                                        className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex gap-4 sm:gap-6 items-start hover:shadow-md transition-shadow"
                                    >
                                        {/* Cover Image */}
                                        <div className="h-24 w-20 sm:h-32 sm:w-24 shrink-0 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-2">
                                            {activeImage ? (
                                                <img 
                                                    src={activeImage} 
                                                    alt={item.book.title} 
                                                    className="max-h-full max-w-full object-contain drop-shadow"
                                                />
                                            ) : (
                                                <ShoppingBag className="h-8 w-8 text-slate-300" />
                                            )}
                                        </div>

                                        {/* Product Details & Actions */}
                                        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:justify-between gap-4 h-full">
                                            <div className="space-y-1">
                                                <span className="inline-flex bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                                                    {item.book.category?.name || 'Book'}
                                                </span>
                                                <Link 
                                                    href={`/books/${item.book.id}`}
                                                    className="block font-bold text-slate-800 text-sm sm:text-base hover:text-primary transition-colors truncate"
                                                >
                                                    {item.book.title}
                                                </Link>
                                                <p className="text-xs text-slate-400">by <span className="font-semibold text-slate-500">{item.book.author}</span></p>
                                                
                                                <div className="pt-2 flex items-center gap-3">
                                                    <span className="text-base font-extrabold text-slate-900">
                                                        {formatCurrency(item.book.selling_price)}
                                                    </span>
                                                    {item.book.mrp > item.book.selling_price && (
                                                        <span className="text-xs text-slate-400 line-through">
                                                            {formatCurrency(item.book.mrp)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Quantity and Remove Actions */}
                                            <div className="flex sm:flex-col justify-between sm:items-end gap-3 shrink-0 pt-2 sm:pt-0">
                                                <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1">
                                                    <button 
                                                        onClick={() => handleUpdateQuantity(item.book.id, item.quantity, -1, item.book.stock)}
                                                        className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-white hover:shadow-sm text-slate-500 transition cursor-pointer"
                                                        disabled={item.quantity <= 1}
                                                    >
                                                        <Minus className="h-4 w-4" />
                                                    </button>
                                                    <span className="w-8 text-center text-xs font-bold text-slate-800">
                                                        {item.quantity}
                                                    </span>
                                                    <button 
                                                        onClick={() => handleUpdateQuantity(item.book.id, item.quantity, 1, item.book.stock)}
                                                        className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-white hover:shadow-sm text-slate-500 transition cursor-pointer"
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                    </button>
                                                </div>

                                                <button
                                                    onClick={() => handleRemove(item.book.id)}
                                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-rose-600 transition cursor-pointer"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                    <span className="hidden sm:inline">Remove</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* RIGHT COLUMN: ORDER SUMMARY */}
                        <div className="lg:col-span-1 space-y-6">
                            {/* COUPON CARD */}
                            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
                                <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                                    <Tag className="h-4 w-4 text-primary" />
                                    <span>Apply Promo Coupon</span>
                                </div>
                                {coupon ? (
                                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-3.5 flex items-center justify-between">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-1.5">
                                                <span className="font-mono font-bold text-emerald-800 border border-dashed border-emerald-300 px-2 py-0.5 rounded bg-emerald-50 text-xs">
                                                    {coupon.code}
                                                </span>
                                                <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Applied</span>
                                            </div>
                                            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                                                You saved <span className="font-extrabold text-emerald-600">{formatCurrency(couponDiscount)}</span> on this order!
                                            </p>
                                        </div>
                                        <button
                                            onClick={handleRemoveCoupon}
                                            className="text-xs font-bold text-rose-500 hover:text-rose-700 cursor-pointer"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-1.5">
                                        <form onSubmit={handleApplyCoupon} className="flex gap-2">
                                            <input
                                                type="text"
                                                placeholder="Enter Code (e.g. WELCOME10)"
                                                value={couponCode}
                                                onChange={(e) => {
                                                    setCouponCode(e.target.value);
                                                    if (errors.coupon_code) {
                                                        errors.coupon_code = null;
                                                    }
                                                }}
                                                className={`flex-1 min-w-0 bg-slate-50 border ${errors.coupon_code ? 'border-rose-500 focus:border-rose-500' : 'border-slate-200 focus:border-primary'} rounded-xl px-3 py-2 text-xs text-slate-800 font-semibold focus:outline-none focus:bg-white transition-all uppercase`}
                                            />
                                            <button
                                                type="submit"
                                                className="bg-primary hover:bg-primary/95 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm shadow-primary/10 transition-all cursor-pointer"
                                            >
                                                Apply
                                            </button>
                                        </form>
                                        {errors.coupon_code && (
                                            <p className="text-[11px] text-rose-500 font-semibold animate-scale-up">
                                                {errors.coupon_code}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
                                <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Order Summary</h3>

                                <div className="space-y-4">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400 font-medium">Price ({cart.length} {cart.length === 1 ? 'item' : 'items'})</span>
                                        <span className="text-slate-800 font-bold">{formatCurrency(mrpTotal)}</span>
                                    </div>
                                    {discount > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-400 font-medium">Discount</span>
                                            <span className="text-emerald-600 font-bold">-{formatCurrency(discount)}</span>
                                        </div>
                                    )}
                                    {couponDiscount > 0 && (
                                        <div className="flex justify-between text-sm animate-scale-up">
                                            <span className="text-slate-400 font-medium flex items-center gap-1">
                                                <Percent className="h-3 w-3 text-emerald-600" />
                                                Coupon Discount ({coupon.code})
                                            </span>
                                            <span className="text-emerald-600 font-bold">-{formatCurrency(couponDiscount)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400 font-medium">Shipping Charges</span>
                                        <span className={`font-bold ${shipping === 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                                            {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                                        </span>
                                    </div>

                                    {shipping > 0 && (
                                        <div className="bg-primary/5 rounded-xl p-3 border border-primary/10 flex items-start gap-2.5">
                                            <Truck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                                            <p className="text-[11px] text-primary/95 font-medium leading-relaxed">
                                                Add items worth <span className="font-extrabold">{formatCurrency(500 - subtotal)}</span> more to qualify for <span className="font-extrabold">FREE Shipping</span>!
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="border-t border-slate-100 pt-4 flex justify-between items-baseline">
                                    <span className="text-base font-extrabold text-slate-900">Total Amount</span>
                                    <span className="text-2xl font-black text-primary tracking-tight">
                                        {formatCurrency(total)}
                                    </span>
                                </div>

                                <button
                                    onClick={() => toast.success('Proceeding to checkout workflow...')}
                                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-primary text-white font-extrabold text-sm shadow-md hover:bg-primary/95 transition-all duration-150 cursor-pointer"
                                >
                                    <span>Proceed to Secure Checkout</span>
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                            </div>

                            {/* SECURE BADGES */}
                            <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 flex gap-3 items-center">
                                <ShieldCheck className="h-8 w-8 text-primary shrink-0" />
                                <div className="space-y-0.5">
                                    <p className="text-xs font-bold text-slate-800">100% Safe & Secure Payments</p>
                                    <p className="text-[10px] text-slate-400 font-semibold leading-none">Your credentials are protected by bank-grade security protocols.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* EMPTY STATE */
                    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white rounded-3xl border border-slate-200/70 shadow-sm space-y-6 max-w-2xl mx-auto">
                        <div className="h-20 w-20 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100 shadow-inner">
                            <ShoppingBag className="h-10 w-10" />
                        </div>

                        <div className="space-y-2 max-w-sm">
                            <h3 className="text-lg font-extrabold text-slate-800 tracking-tight">Your Cart is Empty</h3>
                            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-semibold">
                                Look like you haven't added anything to your cart yet. Explore our extensive selection of literature catalog and find your next favorite reads.
                            </p>
                        </div>

                        <Link
                            href="/"
                            className="inline-flex h-11 px-8 items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
                        >
                            <span>Start Exploring Catalog</span>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}

Cart.layout = (page) => <AppLayout children={page} />;
