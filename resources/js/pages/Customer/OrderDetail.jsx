import React, { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    CheckCircle2, Package, Truck, MapPin, CreditCard, ShoppingBag,
    ArrowLeft, Home, Clock, Banknote, Info, Bike, ShieldCheck,
    Phone, Copy, CheckCheck, XCircle, AlertTriangle, Loader2, Download
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import DeliveryTimeline from '../../components/DeliveryTimeline';
import { formatCurrency, getImageUrl } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function OrderDetail({ order }) {
    const mrpTotal = order.items?.reduce((sum, item) => sum + parseFloat(item.mrp || item.selling_price) * item.quantity, 0) || 0;
    const totalItems = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
    const [otpCopied, setOtpCopied] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    const cancellableStatuses = ['pending', 'confirmed'];
    const canCancel = cancellableStatuses.includes(order.status);

    const handleCancelOrder = () => {
        setCancelling(true);
        router.post(route('customer.orders.cancel', order.id), {}, {
            onSuccess: () => {
                setShowCancelModal(false);
            },
            onFinish: () => setCancelling(false),
        });
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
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

    // REAL-TIME ECHO LISTENER
    useEffect(() => {
        if (!order?.id) return;

        const channel = window.Echo?.private(`order.${order.id}`);
        if (channel) {
            channel.listen('.rider.accepted', (data) => {
                toast.success(data.message || `Rider ${data.rider_name} accepted your delivery!`);
                router.reload();
            });

            channel.listen('.order.status.updated', (data) => {
                const messages = {
                    'picking_up': '📦 Rider is picking up your items from sellers!',
                    'on_the_way': '🚴 Your order is on the way!',
                    'delivered': '✅ Your order has been delivered!',
                };
                toast.success(data.message || messages[data.rider_status] || 'Order status updated!');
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

    // Determine status steps progress
    const steps = [
        { name: 'Confirmed', icon: CheckCircle2, done: true },
        { name: 'Processing', icon: Package, done: ['processing', 'shipped', 'delivered'].includes(order.status) },
        { name: 'Shipped', icon: Truck, done: ['shipped', 'delivered'].includes(order.status) },
        { name: 'Delivered', icon: Home, done: order.status === 'delivered' },
    ];

    return (
        <div className="min-h-screen bg-[#fcfbf7] py-10 sm:py-16 paper-grain">
            <Head title={`Order Details #${order.order_number} - KitabiAdda`} />

            <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                {/* BACK NAVIGATION */}
                <div className="mb-6">
                    <Link
                        href={route('customer.orders')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Orders
                    </Link>
                </div>

                {/* ===== PAGE HEADER ===== */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 mb-8 gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Order ID:</span>
                            <span className="text-[10px] font-mono font-extrabold text-indigo-600 tracking-wide">#{order.order_number}</span>
                        </div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-serif">
                            Order Details
                        </h1>
                    </div>
                    {/* Expected delivery + Cancel button */}
                    <div className="flex items-center gap-3 flex-wrap">
                        {order.status !== 'delivered' && order.status !== 'cancelled' && (
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold">
                                <Clock className="h-4 w-4 shrink-0 text-emerald-600" />
                                Expected: <span className="font-extrabold">{estimatedDelivery()}</span>
                            </div>
                        )}
                        {canCancel && (
                            <button
                                onClick={() => setShowCancelModal(true)}
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100 hover:border-rose-300 transition cursor-pointer"
                            >
                                <XCircle className="h-3.5 w-3.5" />
                                Cancel Order
                            </button>
                        )}
                    </div>
                </div>

                {/* ===== ORDER STATUS PROGRESS ===== */}
                {order.status !== 'cancelled' && order.status !== 'returned' ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-8 shadow-2xs">
                        <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-6 flex items-center gap-2">
                            <Truck className="h-4 w-4 text-indigo-600" />
                            Order Tracking
                        </h3>
                        <div className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar flex-nowrap pb-2 sm:pb-0 sm:flex-wrap">
                            {steps.map((step, idx) => {
                                const Icon = step.icon;
                                return (
                                    <React.Fragment key={idx}>
                                        <div className="flex items-center gap-3.5 shrink-0">
                                            <div className={`h-10 w-10 rounded-full flex items-center justify-center transition-all ${step.done
                                                ? 'bg-indigo-600 text-white shadow-sm ring-4 ring-indigo-50'
                                                : 'bg-slate-100 text-slate-400 border border-slate-200'
                                                }`}>
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className={`text-xs font-extrabold ${step.done ? 'text-slate-800' : 'text-slate-400'}`}>
                                                    {step.name}
                                                </p>
                                                <p className="text-[10px] text-slate-400 font-semibold leading-none mt-0.5">
                                                    {step.done ? 'Completed' : 'Pending'}
                                                </p>
                                            </div>
                                        </div>
                                        {idx < steps.length - 1 && (
                                            <div className={`h-0.5 w-12 sm:w-20 rounded shrink-0 hidden sm:block ${steps[idx + 1].done ? 'bg-indigo-400' : 'bg-slate-100'
                                                }`} />
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className={`rounded-2xl p-5 mb-8 border flex items-center gap-3 shadow-2xs ${order.status === 'cancelled'
                        ? 'bg-rose-50 border-rose-100 text-rose-700'
                        : 'bg-amber-50 border-amber-100 text-amber-700'
                        }`}>
                        <AlertTriangle className="h-5 w-5 shrink-0" />
                        <div>
                            <p className="text-xs font-extrabold">Order was {order.status}</p>
                            <p className="text-[11px] font-semibold mt-0.5 leading-relaxed">
                                This order transaction has been cancelled/returned. Let us know if you need any assistance regarding refunds.
                            </p>
                        </div>
                    </div>
                )}

                {/* ===== SHIPPING & PAYMENT INFO ===== */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* Delivery Address */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs relative">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2 text-slate-800 font-extrabold text-sm">
                                <MapPin className="h-4.5 w-4.5 text-indigo-600" />
                                <span>Delivery Address</span>
                            </div>
                            <span className="text-[9px] font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">
                                Type: {address.type || 'home'}
                            </span>
                        </div>
                        <div className="space-y-1.5 text-xs text-slate-600 font-medium">
                            <p className="font-bold text-slate-800 text-xs capitalize">{address.receiver_name}</p>
                            <p className="text-slate-500 font-semibold">Phone: {address.receiver_phone}</p>
                            <div className="bg-indigo-50/15 border border-indigo-100/50 p-4 rounded-xl mt-3">
                                <p className="text-slate-600 font-semibold leading-relaxed">
                                    {address.address_line_1}
                                    {address.address_line_2 && `, ${address.address_line_2}`}
                                    <br />
                                    <span className="capitalize">{address.city}, {address.state} — {address.pincode}</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
                        <div className="flex items-center gap-2 text-slate-800 font-extrabold text-sm border-b border-slate-100 pb-3">
                            <CreditCard className="h-4.5 w-4.5 text-indigo-600" />
                            <span>Payment & Invoicing</span>
                        </div>
                        <div className="space-y-3.5">
                            <div className="flex justify-between items-start text-xs font-semibold">
                                <div className="space-y-0.5">
                                    <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Method</p>
                                    <p className="text-slate-800 font-bold capitalize">
                                        {payment.payment_method === 'online' ? 'Online Payment' : 'Cash On Delivery'}
                                    </p>
                                </div>
                                <div className="space-y-0.5 text-right">
                                    <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Status</p>
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[9px] font-black capitalize ${payment.payment_status === 'success'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                        : payment.payment_status === 'refunded'
                                            ? 'bg-rose-50 text-rose-600 border border-rose-100'
                                            : 'bg-amber-50 text-amber-600 border border-amber-100'
                                        }`}>
                                        <span className={`h-1.5 w-1.5 rounded-full ${payment.payment_status === 'success'
                                            ? 'bg-emerald-500'
                                            : payment.payment_status === 'refunded'
                                                ? 'bg-rose-500'
                                                : 'bg-amber-400'
                                            }`} />
                                        {payment.payment_status || 'Pending'}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-0.5 text-xs font-semibold">
                                <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Order Placed On</p>
                                <p className="text-slate-600 font-bold">{formatDate(order.created_at)}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ===== GRID FOR ITEMS & BILLING SUMMARY ===== */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* LEFT COLUMN: ITEMS ORDERED */}
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-2xs">
                        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 font-serif">
                            <ShoppingBag className="h-4.5 w-4.5 text-indigo-600" />
                            Items Ordered ({order.items?.length || 0})
                        </h3>

                        <div className="space-y-6 divide-y divide-slate-100">
                            {order.items?.map((item, idx) => {
                                const details = item.book_details || {};
                                const coverImage = details.cover_image || item.book?.images?.find(img => img.is_cover) || item.book?.images?.[0];
                                const imageUrl = getImageUrl(coverImage);
                                const itemDiscountPercent = item.mrp && item.selling_price && item.mrp > item.selling_price
                                    ? Math.round(((item.mrp - item.selling_price) / item.mrp) * 100)
                                    : 0;

                                return (
                                    <div key={item.id} className={`flex flex-col gap-4 ${idx > 0 ? 'pt-6' : ''}`}>
                                        {/* Main Item Row */}
                                        <div className="flex gap-4 items-start">
                                            <div className="h-20 w-16 shrink-0 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-1.5 shadow-xs">
                                                {imageUrl ? (
                                                    <img src={imageUrl} alt={item.title} className="max-h-full max-w-full object-contain" />
                                                ) : (
                                                    <ShoppingBag className="h-6 w-6 text-slate-300" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <span className="inline-block bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider mb-1">
                                                    {details.category_name || 'Book'}
                                                </span>
                                                <p className="text-xs font-bold text-slate-800 truncate font-serif">{item.title}</p>
                                                <p className="text-[10px] text-slate-400 font-semibold">by <span className="capitalize">{item.author}</span></p>

                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className="text-xs font-extrabold text-slate-900">{formatCurrency(item.selling_price)}</span>
                                                    {item.mrp > item.selling_price && (
                                                        <span className="text-[10px] text-slate-400 line-through">{formatCurrency(item.mrp)}</span>
                                                    )}
                                                    {itemDiscountPercent > 0 && (
                                                        <span className="text-[9px] font-extrabold text-orange-600 bg-indigo-50/50 px-1.5 py-0.5 rounded">
                                                            {itemDiscountPercent}% off
                                                        </span>
                                                    )}
                                                    {(() => {
                                                        const commPercent = parseFloat(item.admin_commission_percent ?? 30.00);
                                                        const originalPrice = commPercent < 100 
                                                            ? parseFloat(item.seller_earning) / (1 - commPercent / 100) 
                                                            : parseFloat(item.selling_price);
                                                        if (originalPrice > parseFloat(item.selling_price) + 0.01) {
                                                            return (
                                                                <span className="text-[9px] font-extrabold text-indigo-750 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded" title={`Original Seller Price: ${formatCurrency(originalPrice)}`}>
                                                                    Offer Discount Applied
                                                                </span>
                                                            );
                                                        }
                                                        return null;
                                                    })()}
                                                    <span className="text-[10px] font-bold text-slate-500 shrink-0 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                                                        Qty: {item.quantity}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Details row inside a light blue strip */}
                                        {Object.keys(details).length > 0 && (
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-indigo-50/15 border border-indigo-100/40 p-4 rounded-xl text-[10px] font-semibold text-slate-500 leading-relaxed shadow-3xs">
                                                {details.publisher && (
                                                    <div>
                                                        <p className="text-slate-400 uppercase text-[8px] font-extrabold tracking-wider">Publisher</p>
                                                        <p className="text-slate-700 font-bold truncate mt-0.5">{details.publisher} {details.publication_year && `(${details.publication_year})`}</p>
                                                    </div>
                                                )}
                                                {details.isbn_13 && (
                                                    <div>
                                                        <p className="text-slate-400 uppercase text-[8px] font-extrabold tracking-wider">ISBN-13</p>
                                                        <p className="text-slate-700 font-mono font-bold mt-0.5">{details.isbn_13}</p>
                                                    </div>
                                                )}
                                                {details.language && (
                                                    <div>
                                                        <p className="text-slate-400 uppercase text-[8px] font-extrabold tracking-wider">Language & Pages</p>
                                                        <p className="text-slate-700 font-bold capitalize mt-0.5">{details.language} {details.pages && `· ${details.pages}p`}</p>
                                                    </div>
                                                )}
                                                {details.condition && (
                                                    <div>
                                                        <p className="text-slate-400 uppercase text-[8px] font-extrabold tracking-wider">Condition</p>
                                                        <span className="text-emerald-700 font-bold capitalize mt-0.5 block">{details.condition}</span>
                                                    </div>
                                                )}
                                                {details.weight && (
                                                    <div className="col-span-2 sm:col-span-4 border-t border-indigo-100/40 pt-2 flex flex-wrap gap-x-6 gap-y-1">
                                                        <div>
                                                            <span className="text-slate-400 font-bold uppercase text-[8px] tracking-wider">Weight:</span>{' '}
                                                            <span className="text-slate-700 font-extrabold">{details.weight} g</span>
                                                        </div>
                                                        {details.height && (
                                                            <div>
                                                                <span className="text-slate-400 font-bold uppercase text-[8px] tracking-wider">Dimensions:</span>{' '}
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

                    {/* RIGHT COLUMN: BILLING SUMMARY */}
                    <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-2xs">
                        <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2 font-serif">
                            <Banknote className="h-4.5 w-4.5 text-indigo-600" />
                            Billing Details
                        </h3>
                        <div className="space-y-4 text-xs font-medium">
                            <div className="flex justify-between">
                                <span className="text-slate-550 font-semibold">
                                    Price ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                                </span>
                                <span className="text-slate-800 font-bold">{formatCurrency(mrpTotal)}</span>
                            </div>
                            {(() => {
                                const baseDiscount = parseFloat(order.discount || 0);
                                const globalOfferDiscount = parseFloat(order.global_offer_discount || 0);
                                const subtotalVal = parseFloat(order.subtotal || 0);
                                const comboDiscount = Math.max(0, Math.round((baseDiscount - (mrpTotal - subtotalVal)) * 100) / 100);
                                const mrpDiscount = Math.max(0, Math.round((mrpTotal - subtotalVal - globalOfferDiscount) * 100) / 100);

                                return (
                                    <>
                                        {mrpDiscount > 0 && (
                                            <div className="flex justify-between">
                                                <span className="text-slate-550 font-semibold">MRP Discount</span>
                                                <span className="text-emerald-600 font-bold">-{formatCurrency(mrpDiscount)}</span>
                                            </div>
                                        )}
                                        {globalOfferDiscount > 0 && (
                                            <div className="flex justify-between">
                                                <span className="text-slate-550 font-semibold">
                                                    Offer Discount {order.global_offer_name ? `(${order.global_offer_name})` : ''}
                                                </span>
                                                <span className="text-emerald-600 font-bold">-{formatCurrency(globalOfferDiscount)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between border-t border-slate-100 pt-2 pb-1">
                                            <span className="text-slate-550 font-semibold">Subtotal</span>
                                            <span className="text-slate-800 font-bold">{formatCurrency(order.subtotal)}</span>
                                        </div>
                                        {order.coupon_discount > 0 && (
                                            <div className="flex justify-between">
                                                <span className="text-slate-550 font-semibold">Coupon Discount ({order.coupon_code})</span>
                                                <span className="text-emerald-600 font-bold">-{formatCurrency(order.coupon_discount)}</span>
                                            </div>
                                        )}
                                        {comboDiscount > 0 && (
                                            <div className="flex justify-between">
                                                <span className="text-slate-550 font-semibold">Combo Discount</span>
                                                <span className="text-emerald-600 font-bold">-{formatCurrency(comboDiscount)}</span>
                                            </div>
                                        )}
                                    </>
                                );
                            })()}
                            <div className="flex justify-between">
                                <span className="text-slate-550 font-semibold">Shipping Charges</span>
                                <span className={order.shipping > 0 ? "text-slate-800 font-bold" : "text-emerald-600 font-bold"}>
                                    {order.shipping > 0 ? formatCurrency(order.shipping) : 'FREE'}
                                </span>
                            </div>

                            <div className="h-px bg-slate-100" />

                            <div className="flex justify-between items-baseline pt-1">
                                <span className="text-sm font-bold text-slate-905">Grand Total</span>
                                <span className="text-3xl font-black text-indigo-600 tracking-tight font-serif">
                                    {formatCurrency(order.total)}
                                </span>
                            </div>

                            <button
                                onClick={() => window.print()}
                                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition duration-200 cursor-pointer shadow-xs"
                            >
                                <Download className="h-4 w-4" />
                                <span>Download Invoice</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===== CANCEL ORDER CONFIRMATION MODAL ===== */}
            {showCancelModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
                        onClick={() => !cancelling && setShowCancelModal(false)}
                    />
                    {/* Modal Card */}
                    <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-5">
                        {/* Icon */}
                        <div className="flex justify-center">
                            <div className="h-14 w-14 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center animate-bounce-subtle">
                                <AlertTriangle className="h-7 w-7 text-rose-500" />
                            </div>
                        </div>

                        {/* Content */}
                        <div className="text-center space-y-2">
                            <h2 className="text-base font-extrabold text-slate-900">Cancel This Order?</h2>
                            <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                Are you sure you want to cancel order <span className="font-mono font-bold text-slate-700">#{order.order_number}</span>?
                                This action cannot be undone.
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowCancelModal(false)}
                                disabled={cancelling}
                                className="flex-1 h-10 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                            >
                                Keep Order
                            </button>
                            <button
                                onClick={handleCancelOrder}
                                disabled={cancelling}
                                className="flex-1 h-10 rounded-lg bg-rose-600 text-xs font-bold text-white hover:bg-rose-700 transition disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer"
                            >
                                {cancelling ? (
                                    <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Cancelling...</>
                                ) : (
                                    <><XCircle className="h-3.5 w-3.5" /> Yes, Cancel Order</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

OrderDetail.layout = (page) => <AppLayout children={page} />;
