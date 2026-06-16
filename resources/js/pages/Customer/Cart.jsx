import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, ShieldCheck, Truck, Percent } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import toast from 'react-hot-toast';
import CouponCard from '../../components/CouponCard';
import { formatCurrency, getImageUrl } from '../../utils/helpers';

export default function Cart({ cart = [], coupon = null, summary = {}, errors = {} }) {
    
    const {
        subtotal = 0,
        mrpTotal = 0,
        discount = 0,
        couponDiscount = 0,
        shipping = 0,
        total = 0
    } = summary;



    const handleUpdateQuantity = (id, type, currentQty, delta, maxStock) => {
        const newQty = currentQty + delta;
        if (newQty < 1 || newQty > maxStock || newQty > 5) return;

        const url = type === 'combo'
            ? route('customer.cart.combo.update', { combo: id })
            : route('customer.cart.update', { book: id });

        router.post(url, {
            quantity: newQty
        }, {
            preserveScroll: true,
        });
    };

    const handleRemove = (id, type) => {
        const url = type === 'combo'
            ? route('customer.cart.combo.remove', { combo: id })
            : route('customer.cart.remove', { book: id });

        router.post(url, {}, {
            preserveScroll: true,
        });
    };

    return (
        <div className="min-h-screen bg-slate-50/50 py-10 sm:py-16">
            <Head title="My Shopping Cart - KitabiAdda" />

            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                {/* PAGE HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 mb-10 gap-4">
                    <div className="space-y-1.5">
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                            <div className="h-10 w-10 rounded bg-primary/10 flex items-center justify-center text-primary">
                                <ShoppingBag className="h-5 w-5" />
                            </div>
                            My Shopping Cart
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 font-medium">
                            Review your selected items and proceed to a secure checkout.
                        </p>
                    </div>
                    {cart.length > 0 && (
                        <div className="inline-flex h-9 px-4 items-center justify-center rounded bg-primary/10 text-primary font-bold text-xs">
                            {cart.length} {cart.length === 1 ? 'Item' : 'Items'} Selected
                        </div>
                    )}
                </div>

                {cart.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                        {/* LEFT COLUMN: CART ITEMS */}
                        <div className="lg:col-span-2 space-y-4">
                            {cart.map((item) => {
                                const isCombo = item.type === 'combo';
                                let id, title, author, price, mrp, categoryName, activeImage, stock, detailUrl;

                                if (isCombo) {
                                    id = item.combo.id;
                                    title = item.combo.title;
                                    author = "Multiple Authors";
                                    price = parseFloat(item.combo.price);
                                    mrp = item.combo.books?.reduce((sum, b) => sum + (b.mrp ?? b.selling_price), 0) || 0;
                                    categoryName = "Combo Bundle";
                                    stock = item.combo.books ? Math.min(...item.combo.books.map(b => b.stock)) : 0;
                                    detailUrl = route('customer.combos.show', id);

                                    const firstBook = item.combo.books?.[0];
                                    const resolvedImages = firstBook?.images && firstBook.images.length > 0
                                        ? firstBook.images
                                        : (firstBook?.image_path ? [{ image_path: firstBook.image_path, is_cover: true }] : []);
                                    const coverImage = resolvedImages.find((img) => img.is_cover) || resolvedImages[0];
                                    activeImage = getImageUrl(coverImage);
                                } else {
                                    id = item.book.id;
                                    title = item.book.title;
                                    author = item.book.author;
                                    price = parseFloat(item.book.selling_price);
                                    mrp = parseFloat(item.book.mrp);
                                    categoryName = item.book.category?.name || 'Book';
                                    stock = item.book.stock;
                                    detailUrl = `/books/${id}`;

                                    const resolvedImages = item.book.images && item.book.images.length > 0
                                        ? item.book.images
                                        : (item.book.image_path ? [{ image_path: item.book.image_path, is_cover: true }] : []);
                                    const coverImage = resolvedImages.find((img) => img.is_cover) || resolvedImages[0];
                                    activeImage = getImageUrl(coverImage);
                                }

                                return (
                                    <div 
                                        key={isCombo ? `combo-${id}` : `book-${id}`} 
                                        className="bg-white rounded-xl border border-slate-200/80 p-4 sm:p-5 flex gap-4 sm:gap-6 items-start transition-shadow"
                                    >
                                        {/* Cover Image */}
                                        <div className="h-24 w-20 sm:h-32 sm:w-24 shrink-0 rounded bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-2">
                                            {activeImage ? (
                                                <img 
                                                    src={activeImage} 
                                                    alt={title} 
                                                    className="max-h-full max-w-full object-contain"
                                                />
                                            ) : (
                                                <ShoppingBag className="h-8 w-8 text-slate-300" />
                                            )}
                                        </div>

                                        {/* Product Details & Actions */}
                                        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:justify-between gap-4 h-full">
                                            <div className="space-y-1">
                                                <span className="inline-flex bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                                                    {categoryName}
                                                </span>
                                                <Link 
                                                    href={detailUrl}
                                                    className="block font-bold text-slate-800 text-sm sm:text-base hover:text-primary transition-colors truncate first-letter:uppercase"
                                                >
                                                    {title}
                                                </Link>
                                                <p className="text-xs text-slate-400">by <span className="font-semibold text-slate-500">{author}</span></p>
                                                
                                                {isCombo && item.combo.books && (
                                                    <div className="pt-1.5 space-y-0.5 border-t border-slate-50 mt-1">
                                                        {item.combo.books.map(b => (
                                                            <div key={b.id} className="text-[10px] font-medium text-slate-405 flex items-center gap-1.5">
                                                                <span className="h-1 w-1 rounded-full bg-slate-350 shrink-0" />
                                                                <span className="truncate max-w-[180px]">{b.title}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                <div className="pt-2 flex items-center gap-3">
                                                    <span className="text-base font-extrabold text-slate-900">
                                                        {formatCurrency(price)}
                                                    </span>
                                                    {mrp > price && (
                                                        <span className="text-xs text-slate-400 line-through">
                                                            {formatCurrency(mrp)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Quantity and Remove Actions */}
                                            <div className="flex sm:flex-col justify-between sm:items-end gap-3 shrink-0 pt-2 sm:pt-0">
                                                <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded p-1">
                                                    <button 
                                                        onClick={() => handleUpdateQuantity(id, isCombo ? 'combo' : 'book', item.quantity, -1, stock)}
                                                        className="h-8 w-8 rounded flex items-center justify-center hover:bg-white text-slate-500 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                                        disabled={item.quantity <= 1}
                                                    >
                                                        <Minus className="h-4 w-4" />
                                                    </button>
                                                    <span className="w-8 text-center text-xs font-bold text-slate-800">
                                                        {item.quantity}
                                                    </span>
                                                    <button 
                                                        onClick={() => handleUpdateQuantity(id, isCombo ? 'combo' : 'book', item.quantity, 1, stock)}
                                                        className="h-8 w-8 rounded flex items-center justify-center hover:bg-white text-slate-500 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                                        disabled={item.quantity >= 5 || item.quantity >= stock}
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                    </button>
                                                </div>
                                                {item.quantity >= 5 && (
                                                    <p className="text-[10px] text-amber-600 font-semibold">Max 5 per item</p>
                                                )}

                                                <button
                                                    onClick={() => handleRemove(id, isCombo ? 'combo' : 'book')}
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
                            <CouponCard
                                coupon={coupon}
                                couponDiscount={couponDiscount}
                                errors={errors}
                            />

                            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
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
                                        <div className="bg-primary/5 rounded p-3 border border-primary/10 flex items-start gap-2.5">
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
                                    onClick={() => router.visit(route('customer.checkout'))}
                                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded bg-primary text-white font-extrabold text-sm hover:bg-primary/95 transition-all duration-150 cursor-pointer"
                                >
                                    <span>Proceed to Secure Checkout</span>
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                            </div>

                            {/* SECURE BADGES */}
                            <div className="bg-slate-50 border border-slate-200/60 rounded p-4 flex gap-3 items-center">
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
                    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white rounded-xl border border-slate-200/70 space-y-6 max-w-2xl mx-auto">
                        <div className="h-20 w-20 rounded bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100">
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
                            className="inline-flex h-11 px-8 items-center justify-center gap-2 rounded bg-primary text-xs font-bold text-white transition-colors duration-200 cursor-pointer"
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
