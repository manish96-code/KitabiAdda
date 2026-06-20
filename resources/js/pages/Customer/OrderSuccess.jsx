import React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    CheckCircle2, Package, Truck, MapPin, CreditCard, ShoppingBag,
    ArrowRight, Home, Clock, Receipt, Banknote
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import { formatCurrency, getImageUrl } from '../../utils/helpers';

export default function OrderSuccess({ order }) {


    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };



    // Estimated delivery (5-7 business days from now)
    const estimatedDelivery = () => {
        const start = new Date();
        start.setDate(start.getDate() + 5);
        const end = new Date();
        end.setDate(end.getDate() + 7);
        const opts = { day: 'numeric', month: 'short' };
        return `${start.toLocaleDateString('en-IN', opts)} - ${end.toLocaleDateString('en-IN', opts)}`;
    };

    return (
        <div className="min-h-screen bg-[#fcfbf7] paper-grain py-10 sm:py-16">
            <Head title={`Order Confirmed #${order.order_number} - KitabiAdda`} />

            <div className="mx-auto max-w-3xl px-4 sm:px-6">

                {/* ===== SUCCESS HEADER ===== */}
                <div className="text-center mb-10 animate-[fadeIn_0.4s_ease-out]">
                    {/* Animated checkmark */}
                    <div className="relative mx-auto mb-6 h-20 w-20">
                        <div className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping" />
                        <div className="relative h-20 w-20 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                            <CheckCircle2 className="h-10 w-10 text-white" />
                        </div>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight font-serif">
                        Order Confirmed! 🎉
                    </h1>
                    <p className="text-sm text-slate-500 font-medium mt-2 max-w-md mx-auto">
                        Thank you for your purchase! Your order has been placed successfully and is being processed.
                    </p>

                    {/* Order number badge */}
                    <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded bg-slate-100 border border-slate-200">
                        <Receipt className="h-4 w-4 text-primary" />
                        <span className="text-xs font-bold text-slate-600">Order No:</span>
                        <span className="text-xs font-mono font-extrabold text-primary tracking-wider">{order.order_number}</span>
                    </div>
                </div>

                {/* ===== ORDER DETAILS CARD ===== */}
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 overflow-hidden shadow-2xs animate-[fadeIn_0.5s_ease-out]">

                    {/* Status Timeline */}
                    <div className="bg-gradient-to-r from-primary/5 to-primary/5 px-6 py-4 border-b border-slate-100">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                {/* Step 1: Confirmed */}
                                <div className="flex items-center gap-1.5">
                                    <div className="h-6 w-6 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                    </div>
                                    <span className="text-[10px] font-bold text-emerald-700">Confirmed</span>
                                </div>
                                <div className="h-0.5 w-6 bg-slate-200 rounded" />
                                {/* Step 2: Processing */}
                                <div className="flex items-center gap-1.5">
                                    <div className="h-6 w-6 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center">
                                        <Package className="h-3.5 w-3.5" />
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-400">Processing</span>
                                </div>
                                <div className="h-0.5 w-6 bg-slate-200 rounded" />
                                {/* Step 3: Shipped */}
                                <div className="flex items-center gap-1.5">
                                    <div className="h-6 w-6 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center">
                                        <Truck className="h-3.5 w-3.5" />
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-400">Shipped</span>
                                </div>
                                <div className="h-0.5 w-6 bg-slate-200 rounded hidden sm:block" />
                                {/* Step 4: Delivered */}
                                <div className="hidden sm:flex items-center gap-1.5">
                                    <div className="h-6 w-6 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center">
                                        <Home className="h-3.5 w-3.5" />
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-400">Delivered</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 space-y-6">

                        {/* Delivery & Payment Info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                             {/* Delivery Address */}
                             <div className="bg-[#fcfbf7]/80 border border-slate-200/80 rounded-xl p-4 space-y-2">
                                 <div className="flex items-center gap-2">
                                     <MapPin className="h-4 w-4 text-primary" />
                                     <span className="text-xs font-bold text-slate-800 font-serif">Delivery Address</span>
                                 </div>
                                <div className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                                    <p className="font-extrabold text-slate-800 capitalize">{(order.shipping_address || {}).receiver_name}</p>
                                    <p>{(order.shipping_address || {}).receiver_phone}</p>
                                    <p className="mt-1">
                                        {(order.shipping_address || {}).address_line_1}
                                        {(order.shipping_address || {}).address_line_2 && `, ${(order.shipping_address || {}).address_line_2}`}
                                        <br />
                                        <span className="capitalize">{(order.shipping_address || {}).city}, {(order.shipping_address || {}).state}</span> — {(order.shipping_address || {}).pincode}
                                    </p>
                                </div>
                            </div>

                             {/* Payment & Delivery */}
                             <div className="bg-[#fcfbf7]/80 border border-slate-200/80 rounded-xl p-4 space-y-3">
                                 <div className="space-y-2">
                                     <div className="flex items-center gap-2">
                                         <Banknote className="h-4 w-4 text-primary" />
                                         <span className="text-xs font-bold text-slate-800 font-serif">Payment</span>
                                     </div>
                                    <p className="text-[11px] text-slate-600 font-semibold">
                                        {(order.payment || {}).payment_method === 'online' ? 'Online Payment' : 'Cash on Delivery'}
                                    </p>
                                </div>
                                <div className="h-px bg-slate-200" />
                                <div className="space-y-1.5">
                                     <div className="flex items-center gap-2">
                                         <Clock className="h-4 w-4 text-primary" />
                                         <span className="text-xs font-bold text-slate-800 font-serif">Expected Delivery</span>
                                     </div>
                                    <p className="text-[11px] text-emerald-600 font-bold">{estimatedDelivery()}</p>
                                </div>
                            </div>
                        </div>

                        {/* Items Ordered */}
                        <div>
                             <h4 className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-2 font-serif">
                                 <Package className="h-4 w-4 text-primary" />
                                 Items Ordered ({order.items?.length || 0})
                             </h4>
                            <div className="space-y-2.5">
                                {order.items?.map((item) => {
                                    const coverImage = item.book_details?.cover_image || item.book?.images?.find(img => img.is_cover) || item.book?.images?.[0];
                                    const imageUrl = getImageUrl(coverImage);

                                    return (
                                         <div key={item.id} className="flex items-center gap-3 bg-white/50 border border-slate-200 rounded-xl p-3">
                                             <div className="h-14 w-11 shrink-0 rounded bg-[#fcfbf7] border border-slate-200 flex items-center justify-center overflow-hidden p-1">
                                                {imageUrl ? (
                                                    <img src={imageUrl} alt={item.title} className="max-h-full max-w-full object-contain" />
                                                ) : (
                                                    <ShoppingBag className="h-5 w-5 text-slate-300" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold text-slate-800 truncate">{item.title}</p>
                                                <p className="text-[10px] text-slate-400">by {item.author} · Qty: {item.quantity}</p>
                                            </div>
                                            <span className="text-xs font-extrabold text-slate-800 shrink-0">
                                                {formatCurrency(item.selling_price * item.quantity)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                         {/* Price Summary */}
                         <div className="bg-indigo-50/40 border border-indigo-100/50 rounded-xl p-5 space-y-3">
                             <div className="flex justify-between text-xs">
                                <span className="text-slate-500 font-medium">Subtotal</span>
                                <span className="text-slate-700 font-bold">{formatCurrency(order.subtotal)}</span>
                            </div>
                            {order.discount > 0 && (
                                <div className="flex justify-between text-xs">
                                    <span className="text-slate-500 font-medium">Discount</span>
                                    <span className="text-emerald-600 font-bold">-{formatCurrency(order.discount)}</span>
                                </div>
                            )}
                            {order.coupon_discount > 0 && (
                                <div className="flex justify-between text-xs">
                                    <span className="text-slate-500 font-medium">Coupon ({order.coupon_code})</span>
                                    <span className="text-emerald-600 font-bold">-{formatCurrency(order.coupon_discount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-500 font-medium">Shipping</span>
                                <span className={`font-bold ${order.shipping == 0 ? 'text-emerald-600' : 'text-slate-700'}`}>
                                    {order.shipping == 0 ? 'FREE' : formatCurrency(order.shipping)}
                                </span>
                            </div>
                            <div className="h-px bg-white/60" />
                            <div className="flex justify-between items-baseline">
                                <span className="text-sm font-extrabold text-slate-900">
                                    {(order.payment || {}).payment_method === 'online' ? 'Total Paid' : 'Total Amount'}
                                </span>
                                <span className="text-xl font-black text-primary tracking-tight">{formatCurrency(order.total)}</span>
                            </div>
                        </div>

                        {/* Order Date */}
                        <p className="text-center text-[10px] text-slate-400 font-semibold">
                            Ordered on {formatDate(order.created_at)}
                        </p>
                    </div>
                </div>

                {/* ===== ACTION BUTTONS ===== */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8 animate-[fadeIn_0.6s_ease-out]">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded bg-primary text-white text-xs font-bold hover:bg-primary/95 transition-all cursor-pointer"
                    >
                        <ShoppingBag className="h-4 w-4" />
                        Continue Shopping
                    </Link>
                    <Link
                        href={route('customer.orders')}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50 hover:text-slate-800 transition-all cursor-pointer"
                    >
                        <Package className="h-4 w-4 text-slate-400" />
                        View My Orders
                    </Link>
                </div>
            </div>

            {/* Animation keyframe */}
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(12px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}

OrderSuccess.layout = (page) => <AppLayout children={page} />;
