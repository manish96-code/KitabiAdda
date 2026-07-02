import React, { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2, Package, Truck, MapPin, CreditCard, ShoppingBag,
    ArrowLeft, Home, Clock, Banknote, Info, Bike, ShieldCheck,
    Phone, Copy, CheckCheck, XCircle, AlertTriangle, Loader2, Download,
    Check, Star
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import DeliveryTimeline from '../../components/DeliveryTimeline';
import OrderBillingSummary from '../../components/OrderBillingSummary';
import { formatCurrency, getImageUrl } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function OrderDetail({ order, reviewedBookIds = [], orderReviews = {}, riderReview = null }) {
    const mrpTotal = order.items?.reduce((sum, item) => sum + parseFloat(item.mrp || item.selling_price) * item.quantity, 0) || 0;
    const totalItems = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
    const [otpCopied, setOtpCopied] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    // Book Review State & Hooks
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewBookId, setReviewBookId] = useState(null);
    const [reviewBookTitle, setReviewBookTitle] = useState('');

    const reviewForm = useForm({
        rating: 5,
        comment: '',
    });

    const openReviewModal = (bookId, title) => {
        setReviewBookId(bookId);
        setReviewBookTitle(title);
        reviewForm.setData({
            rating: 5,
            comment: '',
        });
        reviewForm.clearErrors();
        setShowReviewModal(true);
    };

    const handleReviewSubmit = (e) => {
        e.preventDefault();
        reviewForm.post(route('customer.books.reviews.store', reviewBookId), {
            preserveScroll: true,
            onSuccess: () => {
                setShowReviewModal(false);
            },
        });
    };

    // Rider Review State & Hooks
    const [showRiderReviewModal, setShowRiderReviewModal] = useState(false);
    const riderReviewForm = useForm({
        rating: 5,
        comment: '',
    });

    const openRiderReviewModal = () => {
        riderReviewForm.setData({
            rating: 5,
            comment: '',
        });
        riderReviewForm.clearErrors();
        setShowRiderReviewModal(true);
    };

    const handleRiderReviewSubmit = (e) => {
        e.preventDefault();
        riderReviewForm.post(route('customer.orders.rider-reviews.store', order.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowRiderReviewModal(false);
            },
        });
    };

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
                
                if (data.rider_status !== 'delivered' && data.status !== 'delivered') {
                    toast.success(data.customer_message || data.message || messages[data.rider_status] || 'Order status updated!');
                }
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
    const isPaid = (payment.payment_method === 'online' && payment.payment_status === 'success') ||
                   (payment.payment_method === 'cod' && order.status === 'delivered');
    const rider = order.rider;
    const riderUser = rider?.user;
    const hasRider = !!rider;
    const riderStatus = order.rider_status;

    return (
        <div className="min-h-screen bg-[#fcfbf7] py-10 sm:py-16 paper-grain">
            <Head title={`Order Details #${order.order_number} - KitabiAdda`} />

            <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                {/* BACK NAVIGATION */}
                <div className="mb-6">
                    <Link
                        href={route('customer.orders')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-505 hover:text-indigo-600 transition-colors cursor-pointer"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Orders
                    </Link>
                </div>

                {/* PAGE HEADER */}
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

                {/* ORDER STATUS PROGRESS */}
                {order.status === 'cancelled' || order.status === 'returned' ? (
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
                ) : null}

                {/* HORIZONTAL ORDER STATUS PROGRESS BAR */}
                {order.status !== 'cancelled' && order.status !== 'returned' && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-8 shadow-2xs">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-slate-100 pb-4">
                            <div>
                                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                                    <Clock className="h-4 w-4 text-indigo-600 animate-pulse" />
                                    Order Delivery Progress
                                </h3>
                            </div>
                            <div className="text-[10px] text-slate-500 font-bold bg-slate-50 border border-slate-150 rounded-lg px-2.5 py-1 capitalize">
                                Current Status: <span className="text-indigo-650 font-extrabold">{order.status}</span>
                            </div>
                        </div>

                        {/* Stepper container */}
                        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center w-full gap-5 md:gap-4 px-2 py-4">
                            {(() => {
                                const steps = [
                                    { label: 'Confirmed', status: 'confirmed', icon: CheckCircle2 },
                                    { label: 'Shipped', status: 'processing', icon: Package },
                                    { label: 'Out for Delivery', status: 'shipped', icon: Truck },
                                    { label: 'Delivered', status: 'delivered', icon: Home },
                                ];

                                const orderStatusIndex = steps.findIndex(s => s.status === order.status);

                                // A step is done if its index is less than the current status index, OR if the order is delivered
                                const getIsDone = (index) => {
                                    if (order.status === 'delivered') return true;
                                    return index < orderStatusIndex;
                                };

                                // A line is filled if the next step has started or is completed
                                const getIsLineFilled = (index) => {
                                    if (order.status === 'delivered') return true;
                                    return orderStatusIndex >= index + 1;
                                };

                                return steps.map((step, idx) => {
                                    const isDone = getIsDone(idx);
                                    const isCurrent = order.status === step.status;
                                    const StepIcon = step.icon;
                                    
                                    // Fetch logged date for this status
                                    const logTime = (() => {
                                        const logs = order.status_logs || order.statusLogs || [];
                                        const match = [...logs]
                                            .reverse()
                                            .find(l => l.status === step.status);
                                        return match ? match.created_at : null;
                                    })();

                                    const formattedTime = logTime ? new Date(logTime).toLocaleDateString('en-IN', {
                                        day: 'numeric',
                                        month: 'short',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: true
                                    }) : null;

                                    return (
                                        <React.Fragment key={step.status}>
                                            {/* Step Item */}
                                            <div className="flex items-center gap-3 relative z-10 shrink-0">
                                                <div className="flex flex-col items-center relative">
                                                    {/* Circle Icon */}
                                                    <div className={`
                                                        h-9 w-9 rounded-full flex items-center justify-center transition-all duration-300 shadow-xs shrink-0
                                                        ${isDone 
                                                            ? 'bg-emerald-500 text-white shadow-xs' 
                                                            : isCurrent
                                                                ? 'bg-indigo-50 text-indigo-600 border border-indigo-400 animate-pulse'
                                                                : 'bg-slate-100 text-slate-400 border border-slate-200'
                                                        }
                                                    `}>
                                                        {isDone ? <Check className="h-4.5 w-4.5 stroke-[3]" /> : <StepIcon className="h-4.5 w-4.5" />}
                                                    </div>

                                                    {/* Vertical progress line segment (mobile) */}
                                                    {idx < steps.length - 1 && (
                                                        <div className="absolute top-9 left-1/2 -translate-x-1/2 w-0.5 h-5 bg-slate-200 md:hidden z-0 rounded-full overflow-hidden">
                                                            <div 
                                                                className="w-full bg-emerald-500 transition-all duration-500 ease-out origin-top" 
                                                                style={{ height: getIsLineFilled(idx) ? '100%' : '0%' }}
                                                            />
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Step Label & DateTime */}
                                                <div className="flex flex-col text-left">
                                                    <span className={`text-xs md:text-sm font-extrabold capitalize ${isDone ? 'text-emerald-600' : isCurrent ? 'text-indigo-650' : 'text-slate-500'}`}>
                                                        {step.label}
                                                    </span>
                                                    {formattedTime && (
                                                        <span className="text-[10px] text-slate-400 font-bold mt-0.5 whitespace-nowrap">
                                                            {formattedTime}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Desktop connecting line (between step items) */}
                                            {idx < steps.length - 1 && (
                                                <div className="hidden md:block flex-1 h-0.5 bg-slate-200 mx-4 rounded-full overflow-hidden">
                                                    <div 
                                                        className="h-full bg-emerald-500 transition-all duration-500 ease-out" 
                                                        style={{ width: getIsLineFilled(idx) ? '100%' : '0%' }}
                                                    />
                                                </div>
                                            )}
                                        </React.Fragment>
                                    );
                                });
                            })()}
                        </div>


                    </div>
                )}

                {/* LIVE RIDER DELIVERY TIMELINE */}
                {order.status !== 'cancelled' && order.status !== 'returned' && order.rider_id && order.rider_status !== 'pending' && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-8 shadow-2xs">
                        <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-6 flex items-center gap-2 border-b border-slate-100 pb-3">
                            <Truck className="h-4 w-4 text-indigo-600" />
                            Live Delivery Timeline
                        </h3>
                        <div className="pt-2">
                            <DeliveryTimeline order={order} compact={false} />
                        </div>
                    </div>
                )}

                {/* SHIPPING & PAYMENT INFO */}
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

                    {/* Delivery Partner & OTP */}
                    {hasRider && riderStatus !== 'pending' && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs md:col-span-2">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <div className="flex items-center gap-2 text-slate-800 font-extrabold text-sm">
                                    <Truck className="h-4.5 w-4.5 text-indigo-600" />
                                    <span>Delivery Partner Status</span>
                                </div>
                                <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                                    riderStatus === 'delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                    riderStatus === 'on_the_way' ? 'bg-blue-50 text-blue-700 border border-blue-100 animate-pulse' :
                                    riderStatus === 'picking_up' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                                    'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                    {riderStatus === 'delivered' ? 'Delivered' :
                                     riderStatus === 'on_the_way' ? 'On The Way' :
                                     riderStatus === 'picking_up' ? 'Picking Up Items' :
                                     riderStatus === 'accepted' ? 'Accepted' :
                                     'Pending'}
                                </span>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
                                {/* Partner details */}
                                <div className="space-y-2.5 text-xs">
                                    <div className="space-y-1">
                                        <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Delivery Partner</p>
                                        <p className="font-extrabold text-slate-800 capitalize text-sm">{riderUser?.name || 'Assigned Partner'}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Contact Number</p>
                                        <a href={`tel:${riderUser?.mobile}`} className="font-extrabold text-indigo-600 hover:underline">
                                            {riderUser?.mobile || 'N/A'}
                                        </a>
                                    </div>
                                    {(rider.vehicle_type || rider.vehicle_number) && (
                                        <div className="space-y-1">
                                            <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Vehicle Info</p>
                                    <p className="font-bold text-slate-600 capitalize">
                                                {rider.vehicle_type} {rider.vehicle_number && `· ${rider.vehicle_number}`}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* OTP / Review Section */}
                                <div className="flex flex-col justify-center items-center p-4 bg-indigo-50/20 border border-indigo-100/50 rounded-2xl text-center space-y-2">
                                    {riderStatus === 'delivered' && (
                                        riderReview ? (
                                            <div className="flex flex-col items-center space-y-1.5 w-full">
                                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Your Rider Feedback</p>
                                                <div className="flex items-center text-amber-500 gap-0.5 mt-0.5">
                                                    {Array.from({ length: 5 }).map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`h-4.5 w-4.5 ${i < riderReview.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-205'}`}
                                                        />
                                                    ))}
                                                </div>
                                                {riderReview.comment && (
                                                    <p className="text-[11px] text-slate-500 italic leading-normal text-center max-w-[200px] border-t border-slate-100 pt-1.5 mt-1.5 w-full">
                                                        "{riderReview.comment}"
                                                    </p>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center space-y-2 w-full">
                                                <span className="text-2xl">🎉</span>
                                                <p className="text-xs font-extrabold text-emerald-600">Delivery Confirmed</p>
                                                <button
                                                    type="button"
                                                    onClick={openRiderReviewModal}
                                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black transition duration-200 cursor-pointer shadow-xs mt-1"
                                                >
                                                    <Star className="h-3.5 w-3.5 fill-white text-white" />
                                                    Rate Delivery Partner
                                                </button>
                                            </div>
                                        )
                                    )}
                                    
                                    {riderStatus !== 'delivered' && order.delivery_otp && (
                                        <>
                                            <p className="text-slate-400 font-black uppercase tracking-wider text-[9px]">Delivery Verification OTP</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-2xl font-black font-mono tracking-widest text-indigo-650 bg-white border border-indigo-200 px-4 py-1.5 rounded-xl shadow-xs">
                                                    {order.delivery_otp}
                                                </span>
                                                <button
                                                    onClick={copyOtp}
                                                    type="button"
                                                    className="h-10 w-10 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-xs cursor-pointer"
                                                    title="Copy OTP"
                                                >
                                                    {otpCopied ? (
                                                        <CheckCheck className="h-4.5 w-4.5 text-emerald-600" />
                                                    ) : (
                                                        <Copy className="h-4.5 w-4.5" />
                                                    )}
                                                </button>
                                            </div>
                                            <p className="text-[10px] text-slate-500 font-bold leading-normal max-w-[220px] pt-1">
                                                Please share this 6-digit OTP with the delivery partner upon receiving your package.
                                            </p>
                                        </>
                                    )}

                                    {riderStatus !== 'delivered' && !order.delivery_otp && (
                                        <>
                                            <span className="text-xl">⏳</span>
                                            <p className="text-xs font-extrabold text-slate-500">OTP Pending</p>
                                            <p className="text-[10px] text-slate-400 font-semibold leading-normal max-w-[200px]">
                                                OTP will be generated once the rider accepts the order.
                                            </p>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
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
                                                <p className="text-xs font-bold text-slate-800 truncate font-serif">
                                                    {item.title} {details.format && <span className="text-[10px] text-indigo-600 font-sans font-semibold">({details.format})</span>}
                                                </p>
                                                <p className="text-[10px] text-slate-400 font-semibold">by <span className="capitalize">{item.author}</span></p>

                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className="text-xs font-extrabold text-slate-900">{formatCurrency(item.selling_price)}</span>
                                                    {item.mrp > item.selling_price && (
                                                        <span className="text-[10px] text-slate-400 line-through">{formatCurrency(item.mrp)}</span>
                                                    )}
                                                    {itemDiscountPercent > 0 && (
                                                        <span className="text-[9px] font-extrabold text-orange-655 bg-indigo-50/50 px-1.5 py-0.5 rounded">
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
                                                                <span className="text-[9px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded" title={`Original Seller Price: ${formatCurrency(originalPrice)}`}>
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
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-indigo-50/15 border border-indigo-100/40 p-4 rounded-xl text-[10px] font-semibold text-slate-505 leading-relaxed shadow-3xs">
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
                                                {details.format && (
                                                    <div>
                                                        <p className="text-slate-405 uppercase text-[8px] font-extrabold tracking-wider">Format</p>
                                                        <p className="text-slate-700 font-bold capitalize mt-0.5">{details.format}</p>
                                                    </div>
                                                )}
                                                {details.weight && !['ebook', 'audiobook'].includes(details.format?.toLowerCase()) && (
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
                                                {['ebook', 'audiobook'].includes(details.format?.toLowerCase()) && (
                                                    <div className="col-span-2 sm:col-span-4 border-t border-indigo-100/40 pt-3 mt-1 flex items-center justify-between">
                                                        <div>
                                                            <p className="text-slate-400 uppercase text-[8px] font-extrabold tracking-wider">Digital Access</p>
                                                            <p className="text-slate-700 font-bold mt-0.5">
                                                                {isPaid ? 'Your digital copy is ready for download!' : 'Will be available for download once order is paid/delivered.'}
                                                            </p>
                                                        </div>
                                                        {isPaid ? (
                                                            <a
                                                                href={route('customer.orders.download', item.id)}
                                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold transition duration-200 cursor-pointer shadow-xs no-underline"
                                                            >
                                                                <Download className="h-3.5 w-3.5" />
                                                                <span>Download {details.format}</span>
                                                            </a>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-400 text-[10px] font-bold cursor-not-allowed">
                                                                <Clock className="h-3.5 w-3.5" />
                                                                <span>Pending Payment</span>
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Review Button Row */}
                                        {order.status === 'delivered' && (
                                            <div className="border-t border-slate-100 pt-3 mt-3 space-y-2">
                                                {reviewedBookIds.includes(item.book_id) ? (
                                                    <div className="flex flex-col items-end gap-1.5">
                                                        <div className="flex items-center justify-between w-full">
                                                            <div className="flex items-center text-amber-500 gap-0.5">
                                                                {Array.from({ length: 5 }).map((_, i) => (
                                                                    <Star
                                                                        key={i}
                                                                        className={`h-3 w-3 ${i < (orderReviews[item.book_id]?.rating || 5) ? 'fill-amber-500 text-amber-500' : 'text-slate-200'}`}
                                                                    />
                                                                ))}
                                                            </div>
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold">
                                                                <Check className="h-3.5 w-3.5" />
                                                                Reviewed
                                                            </span>
                                                        </div>
                                                        {orderReviews[item.book_id]?.comment && (
                                                            <p className="w-full text-left text-slate-500 italic text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100 mt-1 leading-normal">
                                                                "{orderReviews[item.book_id].comment}"
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="flex justify-end">
                                                        <button
                                                            onClick={() => openReviewModal(item.book_id, item.title)}
                                                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-indigo-600 hover:bg-indigo-50 text-indigo-600 text-[10px] font-bold transition duration-200 cursor-pointer shadow-3xs"
                                                        >
                                                            <Star className="h-3.5 w-3.5" />
                                                            Write a Review
                                                        </button>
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
                    <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
                        <OrderBillingSummary
                            order={order}
                            mrpTotal={mrpTotal}
                            totalItems={totalItems}
                            title="Billing Details"
                            icon={<Banknote className="h-4.5 w-4.5 text-indigo-600" />}
                        >
                            <a
                                href={route('customer.orders.invoice', order.id)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition duration-200 cursor-pointer shadow-xs no-underline"
                            >
                                <Download className="h-4 w-4" />
                                <span>Download Invoice</span>
                            </a>
                        </OrderBillingSummary>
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

            {/* ===== BOOK REVIEW MODAL ===== */}
            {showReviewModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
                        onClick={() => !reviewForm.processing && setShowReviewModal(false)}
                    />
                    {/* Modal Card */}
                    <form onSubmit={handleReviewSubmit} className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
                        <div className="border-b border-slate-100 pb-3">
                            <h2 className="text-sm font-extrabold text-slate-900 font-serif">Write a Customer Review</h2>
                            <p className="text-[10px] text-indigo-650 font-bold mt-1 capitalize truncate max-w-full">
                                Book: {reviewBookTitle}
                            </p>
                        </div>

                        {/* Star Rating picker */}
                        <div className="space-y-1">
                            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Your Rating *</label>
                            <div className="flex items-center gap-1.5 pt-1">
                                {Array.from({ length: 5 }).map((_, i) => {
                                    const ratingValue = i + 1;
                                    return (
                                        <button
                                            type="button"
                                            key={i}
                                            onClick={() => reviewForm.setData('rating', ratingValue)}
                                            className="text-amber-400 hover:scale-110 transition cursor-pointer"
                                        >
                                            <Star
                                                className={`h-6 w-6 ${ratingValue <= reviewForm.data.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Review Comment */}
                        <div className="space-y-1">
                            <label htmlFor="modal-review-comment" className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Review Comment</label>
                            <textarea
                                id="modal-review-comment"
                                value={reviewForm.data.comment}
                                onChange={e => reviewForm.setData('comment', e.target.value)}
                                placeholder="Share your thoughts about the book..."
                                rows="4"
                                className="w-full rounded-lg border border-slate-200 focus:border-indigo-500 bg-white p-2.5 text-xs text-slate-700 placeholder-slate-400 transition focus:outline-none"
                            />
                            {reviewForm.errors.comment && (
                                <span className="text-xs text-rose-500">{reviewForm.errors.comment}</span>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowReviewModal(false)}
                                disabled={reviewForm.processing}
                                className="flex-1 h-10 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={reviewForm.processing}
                                className="flex-1 h-10 rounded-lg bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                            >
                                {reviewForm.processing ? (
                                    <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Submitting...</>
                                ) : (
                                    'Submit Review'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ===== RIDER REVIEW MODAL ===== */}
            {showRiderReviewModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
                        onClick={() => !riderReviewForm.processing && setShowRiderReviewModal(false)}
                    />
                    {/* Modal Card */}
                    <form onSubmit={handleRiderReviewSubmit} className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
                        <div className="border-b border-slate-100 pb-3">
                            <h2 className="text-sm font-extrabold text-slate-900 font-serif">Rate Delivery Partner</h2>
                            <p className="text-[10px] text-indigo-650 font-bold mt-1 capitalize truncate max-w-full">
                                Rider: {riderUser?.name || 'Delivery Partner'}
                            </p>
                        </div>

                        {/* Star Rating picker */}
                        <div className="space-y-1">
                            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Rider Rating *</label>
                            <div className="flex items-center gap-1.5 pt-1">
                                {Array.from({ length: 5 }).map((_, i) => {
                                    const ratingValue = i + 1;
                                    return (
                                        <button
                                            type="button"
                                            key={i}
                                            onClick={() => riderReviewForm.setData('rating', ratingValue)}
                                            className="text-amber-400 hover:scale-110 transition cursor-pointer"
                                        >
                                            <Star
                                                className={`h-6 w-6 ${ratingValue <= riderReviewForm.data.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Review Comment */}
                        <div className="space-y-1">
                            <label htmlFor="modal-rider-comment" className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Comment / Feedback</label>
                            <textarea
                                id="modal-rider-comment"
                                value={riderReviewForm.data.comment}
                                onChange={e => riderReviewForm.setData('comment', e.target.value)}
                                placeholder="Share your delivery experience with this rider..."
                                rows="4"
                                className="w-full rounded-lg border border-slate-200 focus:border-indigo-500 bg-white p-2.5 text-xs text-slate-700 placeholder-slate-400 transition focus:outline-none"
                            />
                            {riderReviewForm.errors.comment && (
                                <span className="text-xs text-rose-500">{riderReviewForm.errors.comment}</span>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowRiderReviewModal(false)}
                                disabled={riderReviewForm.processing}
                                className="flex-1 h-10 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={riderReviewForm.processing}
                                className="flex-1 h-10 rounded-lg bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                            >
                                {riderReviewForm.processing ? (
                                    <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Submitting...</>
                                ) : (
                                    'Submit Feedback'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

OrderDetail.layout = (page) => <AppLayout children={page} />;
