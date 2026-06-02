import React, { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    CheckCircle2, Package, Truck, MapPin, CreditCard, ShoppingBag,
    ArrowLeft, Home, Clock, Banknote, Info, Bike, ShieldCheck, 
    Phone, Copy, CheckCheck
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import DeliveryTimeline from '../../components/DeliveryTimeline';
import { formatCurrency, getImageUrl } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function OrderDetail({ order }) {
    const [otpCopied, setOtpCopied] = useState(false);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Estimated delivery (5-7 business days from order date)
    const estimatedDelivery = () => {
        const start = new Date(order.created_at);
        start.setDate(start.getDate() + 5);
        const end = new Date(order.created_at);
        end.setDate(end.getDate() + 7);
        const opts = { day: 'numeric', month: 'short' };
        return `${start.toLocaleDateString('en-IN', opts)} - ${end.toLocaleDateString('en-IN', opts)}`;
    };

    const copyOtp = () => {
        if (order.delivery_otp) {
            navigator.clipboard.writeText(order.delivery_otp);
            setOtpCopied(true);
            toast.success('OTP copied to clipboard!');
            setTimeout(() => setOtpCopied(false), 2000);
        }
    };

    // ──── REAL-TIME ECHO LISTENER ────
    useEffect(() => {
        if (!order?.id) return;

        const channel = window.Echo?.private(`order.${order.id}`);
        if (channel) {
            channel.listen('.rider.accepted', (data) => {
                toast.success(data.message || `Rider ${data.rider_name} accepted your delivery!`, {
                    duration: 5000, icon: '🚴',
                    style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', fontSize: '13px', padding: '12px 16px' },
                });
                router.reload();
            });

            channel.listen('.order.status.updated', (data) => {
                const messages = {
                    'picking_up': '📦 Rider is picking up your items from sellers!',
                    'on_the_way': '🚴 Your order is on the way!',
                    'delivered': '✅ Your order has been delivered!',
                };
                toast.success(data.message || messages[data.rider_status] || 'Order status updated!', {
                    duration: 5000,
                    style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', fontSize: '13px', padding: '12px 16px' },
                });
                router.reload();
            });

            channel.listen('.order.assigned', () => {
                router.reload();
            });
        }

        return () => {
            if (window.Echo) {
                window.Echo.leave(`order.${order.id}`);
            }
        };
    }, [order?.id]);

    const address = order.shipping_address || {};
    const payment = order.payment || {};
    const rider = order.rider;
    const riderUser = rider?.user;
    const hasRider = !!rider;
    const riderStatus = order.rider_status;

    // Determine status steps progress (original 4-step for basic tracking)
    const steps = [
        { name: 'Confirmed', icon: CheckCircle2, done: true },
        { name: 'Processing', icon: Package, done: ['processing', 'shipped', 'delivered'].includes(order.status) },
        { name: 'Shipped', icon: Truck, done: ['shipped', 'delivered'].includes(order.status) },
        { name: 'Delivered', icon: Home, done: order.status === 'delivered' },
    ];

    return (
        <div className="min-h-screen bg-slate-50/50 py-10 sm:py-16">
            <Head title={`Order Details #${order.order_number} - KitabiAdda`} />

            <div className="mx-auto max-w-4xl px-4 sm:px-6">
                {/* BACK NAVIGATION */}
                <div className="mb-6">
                    <Link
                        href={route('customer.orders')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-colors cursor-pointer"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Orders
                    </Link>
                </div>

                {/* ===== PAGE HEADER ===== */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 mb-8 gap-4">
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Order ID:</span>
                            <span className="text-xs font-mono font-extrabold text-primary tracking-wide">#{order.order_number}</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                            Order Details
                        </h1>
                    </div>
                    {/* Expected delivery message */}
                    {order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold">
                            <Clock className="h-4 w-4 shrink-0" />
                            Expected: <span className="font-extrabold">{estimatedDelivery()}</span>
                        </div>
                    )}
                </div>

                {/* ===== ORDER STATUS PROGRESS ===== */}
                {order.status !== 'cancelled' && order.status !== 'returned' ? (
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 mb-8">
                        <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider mb-5">Order Tracking</h3>
                        <div className="flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
                            {steps.map((step, idx) => {
                                const Icon = step.icon;
                                return (
                                    <React.Fragment key={idx}>
                                        <div className="flex items-center gap-2.5">
                                            <div className={`h-8 w-8 rounded-xl flex items-center justify-center transition-all ${
                                                step.done
                                                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                                                    : 'bg-slate-100 text-slate-400'
                                            }`}>
                                                <Icon className="h-4 w-4" />
                                            </div>
                                            <div>
                                                <p className={`text-xs font-extrabold ${step.done ? 'text-slate-800' : 'text-slate-400'}`}>
                                                    {step.name}
                                                </p>
                                                <p className="text-[10px] text-slate-400 font-semibold leading-none">
                                                    {step.done ? 'Completed' : 'Pending'}
                                                </p>
                                            </div>
                                        </div>
                                        {idx < steps.length - 1 && (
                                            <div className={`h-0.5 w-8 sm:w-16 rounded-full hidden sm:block ${
                                                steps[idx + 1].done ? 'bg-emerald-400' : 'bg-slate-100'
                                            }`} />
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className={`rounded-3xl p-5 mb-8 border flex items-center gap-3 ${
                        order.status === 'cancelled'
                            ? 'bg-rose-50 border-rose-100 text-rose-700'
                            : 'bg-amber-50 border-amber-100 text-amber-700'
                    }`}>
                        <Info className="h-5 w-5 shrink-0" />
                        <div>
                            <p className="text-xs font-extrabold">Order was {order.status}</p>
                            <p className="text-[11px] font-semibold mt-0.5 leading-relaxed">
                                This order transaction has been cancelled/returned. Let us know if you need any assistance regarding refunds or cancellation details.
                            </p>
                        </div>
                    </div>
                )}

                {/* ===== DELIVERY TRACKING SECTION (NEW) ===== */}
                {hasRider && order.status !== 'cancelled' && order.status !== 'returned' && (
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 mb-8 space-y-5">
                        <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                            <Bike className="h-4.5 w-4.5 text-primary" />
                            Live Delivery Tracking
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {/* Left: Delivery Timeline */}
                            <div>
                                <DeliveryTimeline order={order} compact={false} />
                            </div>

                            {/* Right: Rider Info + OTP */}
                            <div className="space-y-4">
                                {/* Rider Info Card */}
                                <div className="rounded-2xl border border-slate-200 p-4 bg-gradient-to-br from-slate-50 to-white space-y-3">
                                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Your Delivery Rider</p>
                                    <div className="flex items-center gap-3">
                                        <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center font-black text-sm shadow-lg shadow-orange-200 shrink-0">
                                            {riderUser?.name ? riderUser.name.substring(0, 2).toUpperCase() : 'RD'}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-extrabold text-slate-800 capitalize truncate">
                                                {riderUser?.name || 'Assigned Rider'}
                                            </p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-[10px] text-slate-500 font-semibold capitalize">
                                                    {rider.vehicle_type || 'Vehicle'}
                                                </span>
                                                {rider.vehicle_number && (
                                                    <>
                                                        <span className="text-slate-300">•</span>
                                                        <span className="text-[10px] font-mono font-bold text-slate-600 uppercase">
                                                            {rider.vehicle_number}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        {/* Status badge */}
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-wider shrink-0 ${
                                            riderStatus === 'delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                            riderStatus === 'on_the_way' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                            riderStatus === 'picking_up' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                                            riderStatus === 'accepted' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                            'bg-amber-50 text-amber-700 border border-amber-100'
                                        }`}>
                                            <span className={`h-1.5 w-1.5 rounded-full ${
                                                riderStatus === 'delivered' ? 'bg-emerald-500' :
                                                ['on_the_way', 'picking_up', 'accepted'].includes(riderStatus) ? 'bg-blue-500 animate-pulse' :
                                                'bg-amber-500'
                                            }`} />
                                            {riderStatus === 'on_the_way' ? 'On The Way' :
                                             riderStatus === 'picking_up' ? 'Picking Up' :
                                             riderStatus || 'Pending'}
                                        </span>
                                    </div>

                                    {/* Contact info */}
                                    {riderUser?.mobile && (
                                        <div className="flex items-center gap-2 bg-slate-100/60 rounded-xl px-3 py-2 border border-slate-200/50">
                                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                                            <span className="text-[11px] font-bold text-slate-600">{riderUser.mobile}</span>
                                        </div>
                                    )}
                                </div>

                                {/* OTP Display Card */}
                                {order.delivery_otp && riderStatus !== 'delivered' && (
                                    <div className="rounded-2xl border-2 border-dashed border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50/50 p-5 text-center space-y-3">
                                        <div className="flex items-center justify-center gap-2">
                                            <ShieldCheck className="h-5 w-5 text-orange-500" />
                                            <p className="text-xs font-extrabold text-orange-800 uppercase tracking-wider">Delivery OTP</p>
                                        </div>
                                        <p className="text-[10px] text-orange-600/80 font-medium">
                                            Share this OTP with the rider to confirm delivery
                                        </p>
 
                                        {/* Large OTP display */}
                                        <div className="flex justify-center gap-2">
                                            {String(order.delivery_otp).split('').map((digit, i) => (
                                                <div key={i} className="h-12 w-10 rounded-xl bg-white border-2 border-orange-200 flex items-center justify-center text-lg font-black text-slate-900 shadow-sm">
                                                    {digit}
                                                </div>
                                            ))}
                                        </div>

                                        {/* Copy button */}
                                        <button
                                            type="button"
                                            onClick={copyOtp}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-orange-200 text-xs font-bold text-orange-700 hover:bg-orange-100 transition-colors cursor-pointer shadow-sm"
                                        >
                                            {otpCopied ? (
                                                <><CheckCheck className="h-3.5 w-3.5 text-emerald-500" /> Copied!</>
                                            ) : (
                                                <><Copy className="h-3.5 w-3.5" /> Copy OTP</>
                                            )}
                                        </button>
                                    </div>
                                )}

                                {/* Delivered success message */}
                                {riderStatus === 'delivered' && (
                                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-1">
                                        <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
                                        <p className="text-xs font-extrabold text-emerald-800">Order Delivered Successfully!</p>
                                        {order.delivered_at && (
                                            <p className="text-[10px] text-emerald-600 font-semibold">
                                                Delivered on {formatDate(order.delivered_at)}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* ===== SHIPPING & PAYMENT INFO ===== */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                    {/* Delivery Address */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                        <div className="flex items-center gap-2 text-slate-800 font-extrabold text-sm border-b border-slate-100 pb-3">
                            <MapPin className="h-4.5 w-4.5 text-primary" />
                            <span>Delivery Address</span>
                        </div>
                        <div className="text-[11px] text-slate-600 font-semibold leading-relaxed space-y-1">
                            <p className="font-extrabold text-slate-800 text-xs capitalize">{address.receiver_name}</p>
                            <p className="text-slate-500">Phone: {address.receiver_phone}</p>
                            <div className="h-1" />
                            <p className="text-slate-600 font-medium">
                                {address.address_line_1}
                                {address.address_line_2 && `, ${address.address_line_2}`}
                            </p>
                            <p className="text-slate-600 font-medium capitalize">
                                {address.city}, {address.state} — <span className="font-mono font-bold">{address.pincode}</span>
                            </p>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-slate-100 text-slate-600 border capitalize mt-2">
                                Type: {address.type || 'home'}
                            </span>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                        <div className="flex items-center gap-2 text-slate-800 font-extrabold text-sm border-b border-slate-100 pb-3">
                            <CreditCard className="h-4.5 w-4.5 text-primary" />
                            <span>Payment & Invoicing</span>
                        </div>
                        <div className="space-y-3.5">
                            <div className="flex justify-between items-start text-xs">
                                <div className="space-y-0.5">
                                    <p className="text-slate-400 font-medium">Method</p>
                                    <p className="text-slate-800 font-extrabold capitalize">
                                        {payment.payment_method === 'online' ? 'Online Payment' : 'Cash on Delivery'}
                                    </p>
                                </div>
                                <div className="space-y-0.5 text-right">
                                    <p className="text-slate-400 font-medium">Status</p>
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold capitalize ${
                                        payment.payment_status === 'success'
                                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                            : 'bg-amber-50 text-amber-600 border border-amber-100'
                                    }`}>
                                        <span className={`h-1.5 w-1.5 rounded-full ${payment.payment_status === 'success' ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                                        {payment.payment_status}
                                    </span>
                                </div>
                            </div>

                            {payment.transaction_id && (
                                <div className="space-y-0.5 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                    <p className="text-slate-400 font-medium">Transaction ID</p>
                                    <p className="text-slate-700 font-mono font-bold tracking-wide truncate">{payment.transaction_id}</p>
                                </div>
                            )}

                            <div className="space-y-0.5 text-xs">
                                <p className="text-slate-400 font-medium">Order Placed On</p>
                                <p className="text-slate-600 font-bold">{formatDate(order.created_at)}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ===== ITEMS ORDERED & RICH BOOK DETAILS ===== */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 mb-8 space-y-5">
                    <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                        <ShoppingBag className="h-4.5 w-4.5 text-primary" />
                        Items Ordered ({order.items?.length || 0})
                    </h3>

                    <div className="space-y-6 divide-y divide-slate-100">
                        {order.items?.map((item, idx) => {
                            const details = item.book_details || {};
                            const coverImage = details.cover_image || item.book?.images?.find(img => img.is_cover) || item.book?.images?.[0];
                            const imageUrl = getImageUrl(coverImage);

                            return (
                                <div key={item.id} className={`flex flex-col gap-4 ${idx > 0 ? 'pt-6' : ''}`}>
                                    {/* Main Item Row */}
                                    <div className="flex gap-4 items-start">
                                        <div className="h-20 w-16 shrink-0 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-1.5 shadow-sm">
                                            {imageUrl ? (
                                                <img src={imageUrl} alt={item.title} className="max-h-full max-w-full object-contain" />
                                            ) : (
                                                <ShoppingBag className="h-6 w-6 text-slate-300" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <span className="inline-flex bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider mb-1">
                                                {details.category_name || 'Book'}
                                            </span>
                                            <p className="text-xs font-bold text-slate-800 truncate">{item.title}</p>
                                            <p className="text-[10px] text-slate-400 font-medium">by <span className="font-semibold text-slate-500">{item.author}</span></p>
                                            
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className="text-xs font-extrabold text-slate-900">{formatCurrency(item.selling_price)}</span>
                                                {item.mrp > item.selling_price && (
                                                    <span className="text-[10px] text-slate-400 line-through">{formatCurrency(item.mrp)}</span>
                                                )}
                                                <span className="text-[10px] font-bold text-slate-500 shrink-0 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                                                    Qty: {item.quantity}
                                                </span>
                                            </div>
                                        </div>
                                        <span className="text-xs font-extrabold text-slate-900 shrink-0 self-center">
                                            {formatCurrency(item.selling_price * item.quantity)}
                                        </span>
                                    </div>

                                    {/* Rich Details Expander/Grid (if details are present) */}
                                    {Object.keys(details).length > 0 && (
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100 text-[10px] font-semibold text-slate-500">
                                            {details.publisher && (
                                                <div>
                                                    <p className="text-slate-400 uppercase text-[8px] font-extrabold">Publisher</p>
                                                    <p className="text-slate-700 font-bold truncate mt-0.5">{details.publisher} {details.publication_year && `(${details.publication_year})`}</p>
                                                </div>
                                            )}
                                            {details.isbn_13 && (
                                                <div>
                                                    <p className="text-slate-400 uppercase text-[8px] font-extrabold">ISBN-13</p>
                                                    <p className="text-slate-700 font-mono font-bold mt-0.5">{details.isbn_13}</p>
                                                </div>
                                            )}
                                            {details.language && (
                                                <div>
                                                    <p className="text-slate-400 uppercase text-[8px] font-extrabold">Language & Pages</p>
                                                    <p className="text-slate-700 font-bold capitalize mt-0.5">{details.language} {details.pages && `· ${details.pages}p`}</p>
                                                </div>
                                            )}
                                            {details.condition && (
                                                <div>
                                                    <p className="text-slate-400 uppercase text-[8px] font-extrabold">Book Condition</p>
                                                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[8px] font-extrabold capitalize mt-0.5 ${
                                                        details.condition === 'new' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                                                    }`}>
                                                        {details.condition}
                                                    </span>
                                                </div>
                                            )}
                                            {details.weight && (
                                                <div className="col-span-2 sm:col-span-4 border-t border-slate-200/40 pt-2 flex flex-wrap gap-x-6 gap-y-1">
                                                    <div>
                                                        <span className="text-slate-400 font-bold">Weight:</span>{' '}
                                                        <span className="text-slate-700 font-extrabold">{details.weight} g</span>
                                                    </div>
                                                    {details.height && (
                                                        <div>
                                                            <span className="text-slate-400 font-bold">Dimensions:</span>{' '}
                                                            <span className="text-slate-700 font-extrabold">
                                                                {details.length || '0'} × {details.breadth || '0'} × {details.height || '0'} cm
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ===== BILLING SUMMARY CARD ===== */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                    <h3 className="text-sm font-extrabold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
                        <Banknote className="h-4.5 w-4.5 text-primary" />
                        Billing Details
                    </h3>
                    <div className="space-y-3">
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
                                <span className="text-slate-500 font-medium">Coupon Discount ({order.coupon_code})</span>
                                <span className="text-emerald-600 font-bold">-{formatCurrency(order.coupon_discount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-xs">
                            <span className="text-slate-500 font-medium">Shipping Charges</span>
                            <span className={`font-bold ${order.shipping == 0 ? 'text-emerald-600' : 'text-slate-700'}`}>
                                {order.shipping == 0 ? 'FREE' : formatCurrency(order.shipping)}
                            </span>
                        </div>
                        <div className="h-px bg-slate-100" />
                        <div className="flex justify-between items-baseline">
                            <span className="text-sm font-extrabold text-slate-900">Grand Total Paid</span>
                            <span className="text-xl font-black text-primary tracking-tight">{formatCurrency(order.total)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

OrderDetail.layout = (page) => <AppLayout children={page} />;
