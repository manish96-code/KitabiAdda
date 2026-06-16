import React from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import AppLayout from '../../layouts/AppLayout';
import DiscountBadge from '@/components/DiscountBadge';
import {
    Package,
    ShoppingCart,
    ArrowRight,
    Store,
    MapPin,
    ArrowLeft,
    CheckCircle2,
    BookOpen,
    Tag
} from 'lucide-react';

export default function ComboDetail({ combo }) {
    const { auth } = usePage().props;
    const seller = combo.seller;
    const isComboInCart = auth?.cart_combo_ids?.includes(combo.id) || false;

    const getImageUrl = (img) => {
        if (!img) return null;
        const path = typeof img === 'string' ? img : img.image_path;
        if (!path) return null;
        return path.startsWith('http') ? path : `/storage/${path}`;
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(value);
    };

    const mrpSum = combo.books?.reduce((sum, b) => sum + (b.mrp ?? b.selling_price), 0) || 0;
    const price = parseFloat(combo.price);
    const discountPercent = mrpSum > price
        ? Math.round(((mrpSum - price) / mrpSum) * 100)
        : 0;
    const savings = mrpSum - price;

    const handleAddComboToCart = () => {
        router.post(route('customer.cart.combo.add', combo.id), {}, {
            preserveScroll: true,
            preserveState: false,
        });
    };

    return (
        <div className="min-h-screen bg-slate-50/50 py-8">
            <Head title={`${combo.title} - Book Combo Bundle`} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Breadcrumbs / Back button */}
                <div className="mb-6">
                    <Link
                        href={route('home')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Home
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* LEFT Side: Bundle Contents */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-150 pb-3">
                                <BookOpen className="h-5 w-5 text-primary" />
                                Books Included in this Bundle ({combo.books?.length ?? 0})
                            </h2>

                            <div className="divide-y divide-slate-100 mt-2">
                                {combo.books?.map((book) => {
                                    const cover = book.images?.find(img => img.is_cover) || book.images?.[0];
                                    const coverUrl = getImageUrl(cover);

                                    return (
                                        <div key={book.id} className="py-5 flex flex-col sm:flex-row gap-5 first:pt-3 last:pb-0">
                                            {/* Book Thumbnail */}
                                            <div className="w-24 h-32 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 shrink-0 flex items-center justify-center self-center sm:self-start">
                                                {coverUrl ? (
                                                    <img src={coverUrl} alt={book.title} className="h-full w-full object-cover" />
                                                ) : (
                                                    <BookOpen className="h-8 w-8 text-slate-300" />
                                                )}
                                            </div>

                                            {/* Book Metadata */}
                                            <div className="flex-1 min-w-0 space-y-2">
                                                <div className="flex items-start justify-between flex-wrap gap-2">
                                                    <div>
                                                        <h3 className="font-bold text-slate-800 text-sm hover:text-primary transition-colors first-letter:uppercase">
                                                            <Link href={route('customer.books.show', book.id)}>
                                                                {book.title}
                                                            </Link>
                                                        </h3>
                                                        <p className="text-xs text-slate-500 capitalize mt-0.5">by {book.author}</p>
                                                    </div>
                                                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase ${book.condition === 'new' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                                        {book.condition}
                                                    </span>
                                                </div>

                                                {book.description && (
                                                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                                                        {book.description}
                                                    </p>
                                                )}

                                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-500 font-semibold">
                                                    {book.language && <span>Language: {book.language}</span>}
                                                    {book.publisher && <span>Publisher: <span className="capitalize">{book.publisher}</span></span>}
                                                    {book.category?.name && <span>Category: {book.category.name}</span>}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT Side: Pricing & Bundle Checkout */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm sticky top-20 space-y-6">
                            <div className="space-y-2">
                                <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wide">
                                    <Tag className="h-3 w-3" />
                                    Bundle Offer
                                </div>
                                <h1 className="text-xl sm:text-2xl font-bold text-slate-800 leading-tight first-letter:uppercase">
                                    {combo.title}
                                </h1>
                                {combo.description && (
                                    <p className="text-xs text-slate-500 leading-normal">
                                        {combo.description}
                                    </p>
                                )}
                            </div>

                            <div className="h-px bg-slate-150" />

                            {/* Pricing Card */}
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bundle Special Price</p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-3xl font-extrabold text-slate-800">{formatCurrency(price)}</span>
                                        {savings > 0 && (
                                            <span className="text-sm font-semibold text-slate-400 line-through">{formatCurrency(mrpSum)}</span>
                                        )}
                                    </div>
                                </div>

                                {savings > 0 && (
                                    <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg border border-emerald-100 flex items-center justify-between text-xs font-bold">
                                        <span>Bundle Saving:</span>
                                        <span className="text-emerald-700">-{formatCurrency(savings)} ({discountPercent}% off)</span>
                                    </div>
                                )}

                                {/* CTA Button */}
                                <div>
                                    {isComboInCart ? (
                                        <Link
                                            href="/cart"
                                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-650 transition text-white font-bold text-xs rounded-lg shadow-md"
                                        >
                                            <ShoppingCart className="h-4 w-4" />
                                            <span>Go to Cart</span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    ) : (
                                        <button
                                            onClick={handleAddComboToCart}
                                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-primary hover:bg-primary/95 transition text-white font-bold text-xs rounded-lg shadow-md cursor-pointer"
                                        >
                                            <ShoppingCart className="h-4 w-4" />
                                            <span>Add Bundle to Cart</span>
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Seller Card */}
                            {seller && (
                                <div className="bg-slate-50 rounded-lg p-4 space-y-3 text-xs border border-slate-100">
                                    <div className="flex items-center gap-1.5 font-bold text-slate-700">
                                        <Store className="h-4 w-4 text-primary" />
                                        <span>Sold by Seller</span>
                                    </div>
                                    <div className="flex gap-3 items-center">
                                        <div className="h-10 w-10 bg-primary/10 text-primary font-bold flex items-center justify-center rounded text-sm shrink-0">
                                            {(seller.seller?.shop_name || seller.name || 'S').substring(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-800 truncate">{seller.seller?.shop_name || seller.name}</p>
                                            {seller.seller?.city && (
                                                <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-0.5">
                                                    <MapPin className="h-3 w-3" />
                                                    {seller.seller.city}, {seller.seller.state}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

ComboDetail.layout = AppLayout;
