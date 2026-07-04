import React, { useState, useEffect, useCallback } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import RiderLayout from '@/layouts/RiderLayout';
import CountdownTimer from '@/components/CountdownTimer';
import OtpVerifyModal from '@/components/OtpVerifyModal';
import DeliveryTimeline from '@/components/DeliveryTimeline';
import { 
    Bike, Package, Wallet, Clock, MapPin, Check, X, User, 
    AlertCircle, Store, Phone, ChevronRight, Truck, 
    ShieldCheck, CheckCircle2, ArrowRight, Star, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

function Dashboard() {
    const { rider, orders = [], returnRequests = [] } = usePage().props;
    const [otpModal, setOtpModal] = useState({ open: false, orderId: null });
    const [otpError, setOtpError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Return Pickup states
    const [showReturnVerifyModal, setShowReturnVerifyModal] = useState(false);
    const [selectedReturn, setSelectedReturn] = useState(null);
    const [verificationStatus, setVerificationStatus] = useState('accepted');
    const [verificationNotes, setVerificationNotes] = useState('');
    const [verificationNotesError, setVerificationNotesError] = useState('');
    const [verificationImages, setVerificationImages] = useState([]);
    const [isReturnSubmitting, setIsReturnSubmitting] = useState(false);

    const handleReturnVerifyChange = (e) => {
        setVerificationImages(Array.from(e.target.files));
    };

    const handleReturnVerifySubmit = (e) => {
        e.preventDefault();
        if (!verificationNotes || verificationNotes.trim().length < 5) {
            setVerificationNotesError('Please enter detailed verification notes (at least 5 characters).');
            return;
        } else {
            setVerificationNotesError('');
        }

        setIsReturnSubmitting(true);
        const formData = new FormData();
        formData.append('verification_status', verificationStatus);
        formData.append('verification_notes', verificationNotes);
        verificationImages.forEach((img, idx) => {
            formData.append(`images[${idx}]`, img);
        });

        router.post(route('rider.returns.verify', selectedReturn.id), formData, {
            onSuccess: () => {
                setShowReturnVerifyModal(false);
                setVerificationNotes('');
                setVerificationNotesError('');
                setVerificationImages([]);
                toast.success('Return verification logged successfully.');
            },
            onFinish: () => setIsReturnSubmitting(false)
        });
    };

    const handleDeliverReturnToSeller = (returnId) => {
        if (!confirm('Mark this returned order package as delivered back to the seller?')) return;
        router.post(route('rider.returns.deliver', returnId), {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Return order delivered back to seller.');
            }
        });
    };

    // Filter orders based on rider status
    const pendingRequests = orders.filter(o => o.rider_status === 'pending');
    
    const activeDeliveries = orders.filter(o => 
        ['accepted', 'picking_up', 'on_the_way'].includes(o.rider_status)
    );

    const completedDeliveries = orders.filter(o => 
        o.rider_status === 'delivered'
    );

    // ──── REAL-TIME ECHO LISTENER ────
    useEffect(() => {
        if (!rider?.id) return;

        const channel = window.Echo?.private(`rider.${rider.id}`);
        if (channel) {
            channel.listen('.order.assigned', (data) => {
                if (data?.message) {
                    toast.success(data.message, {
                        duration: 6000,
                        icon: '🚴',
                        style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', fontSize: '13px', padding: '12px 16px' },
                    });
                }
                // Reload dashboard data
                router.reload({ only: ['orders'] });
            });

            channel.listen('.order.status.updated', (data) => {
                const msg = data?.rider_message || data?.message;
                if (msg) {
                    toast.success(msg, {
                        duration: 6000,
                        icon: 'ℹ️',
                        style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', fontSize: '13px', padding: '12px 16px' },
                    });
                }
                router.reload({ only: ['orders'] });
            });
        }

        return () => {
            if (window.Echo) {
                window.Echo.leave(`rider.${rider.id}`);
            }
        };
    }, [rider?.id]);

    // ──── ACTION HANDLERS ────
    const handleAcceptRequest = (orderId) => {
        router.post(route('rider.orders.accept', orderId), {}, {
            preserveScroll: true,
        });
    };

    const handleRejectRequest = (orderId) => {
        router.post(route('rider.orders.reject', orderId), {}, {
            preserveScroll: true,
        });
    };

    const handlePickupItem = (orderId, itemId) => {
        router.post(route('rider.orders.pickupItem', { id: orderId, itemId }), {}, {
            preserveScroll: true,
        });
    };

    const handleMarkOnTheWay = (orderId) => {
        router.post(route('rider.orders.onTheWay', orderId), {}, {
            preserveScroll: true,
        });
    };

    const handleDeliverOrder = (otp) => {
        setIsSubmitting(true);
        setOtpError('');
        router.post(route('rider.orders.deliver', otpModal.orderId), { otp }, {
            preserveScroll: true,
            onSuccess: () => {
                setOtpModal({ open: false, orderId: null });
                setIsSubmitting(false);
            },
            onError: (errors) => {
                setIsSubmitting(false);
                setOtpError(errors?.otp || errors?.error || 'Invalid OTP. Please try again.');
            }
        });
    };

    // ──── STATS ────
    const totalDeliveriesCount = completedDeliveries.length;
    const activeDeliveriesCount = activeDeliveries.length;
    const totalEarningsAmount = totalDeliveriesCount * 50;

    // Average rider rating from customer reviews
    const allReviews = orders.filter(o => o.rider_review).map(o => o.rider_review);
    const avgRating = allReviews.length > 0
        ? (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(1)
        : '—';

    const statsCards = [
        { title: 'Total Deliveries', value: totalDeliveriesCount.toString(), icon: Package, color: 'from-orange-500 to-orange-600', shadowColor: 'shadow-orange-500/15', description: 'Completed runs' },
        { title: 'Total Earnings', value: `₹${totalEarningsAmount}`, icon: Wallet, color: 'from-emerald-500 to-emerald-600', shadowColor: 'shadow-emerald-500/15', description: '₹50 incentive per order' },
        { title: 'Active Runs', value: activeDeliveriesCount.toString(), icon: Bike, color: 'from-blue-500 to-blue-600', shadowColor: 'shadow-blue-500/15', description: 'Deliveries in progress' },
        { title: 'Your Rating', value: avgRating, icon: Star, color: 'from-amber-500 to-amber-600', shadowColor: 'shadow-amber-500/15', description: `${allReviews.length} customer review${allReviews.length !== 1 ? 's' : ''}` },
    ];

    const getSellerGroups = (items) => {
        const groups = {};
        items.forEach(item => {
            const seller = item.book?.seller;
            const sellerId = seller?.id || 'unknown';
            if (!groups[sellerId]) {
                groups[sellerId] = {
                    seller: seller,
                    sellerProfile: seller?.seller || {},
                    items: [],
                };
            }
            groups[sellerId].items.push(item);
        });
        return Object.values(groups);
    };

    return (
        <>
            <Head title="Rider Dashboard" />

            {/* Page Header */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                        Rider Dashboard
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        Track your deliveries, earnings, and delivery route requests.
                    </p>
                </div>

                {rider && (
                    <div>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                            rider.status === 'approved' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                : rider.status === 'pending'
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                    : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                            <span className={`h-2 w-2 rounded-full ${
                                rider.status === 'approved' ? 'bg-emerald-500 animate-pulse' : rider.status === 'pending' ? 'bg-amber-500' : 'bg-red-500'
                            }`} />
                            Rider Account: {rider.status.charAt(0).toUpperCase() + rider.status.slice(1)}
                        </span>
                    </div>
                )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
                {statsCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.title}
                            className="relative overflow-hidden rounded-lg border border-slate-200/80 bg-white p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5"
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-[9px] sm:text-[10px] font-bold capitalize tracking-wider text-slate-500 mb-1">
                                        {card.title}
                                    </p>
                                    <p className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                                        {card.value}
                                    </p>
                                    <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 font-medium hidden sm:block">
                                        {card.description}
                                    </p>
                                </div>
                                <div className={`rounded-md bg-gradient-to-tr ${card.color} p-2 sm:p-2.5 text-white`}>
                                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="space-y-8">

                <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6">
                    <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                        <AlertCircle className="h-4.5 w-4.5 text-amber-500" />
                        New Delivery Requests ({pendingRequests.length})
                    </h3>

                    {pendingRequests.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {pendingRequests.map((order) => {
                                const address = order.shipping_address || {};
                                return (
                                    <div key={order.id} className="border border-slate-200 hover:border-orange-200 rounded-lg p-4 bg-slate-50/30 hover:bg-orange-50/10 transition-all duration-200 space-y-4">
                                        {/* Header with countdown */}
                                        <div className="flex justify-between items-start gap-3">
                                            <div className="min-w-0 flex-1">
                                                <span className="font-mono text-xs font-black text-slate-800 uppercase">
                                                    #{order.order_number}
                                                </span>
                                                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                                                    Assigned to you
                                                </p>
                                                <span className={`inline-flex items-center rounded px-2 py-0.5 text-[9px] font-black capitalize tracking-wider mt-1 ${
                                                    order.payment?.payment_method === 'online' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                                                }`}>
                                                    {order.payment?.payment_method === 'online' ? 'Prepaid' : 'COD'}
                                                </span>
                                            </div>
                                            {/* Countdown Timer */}
                                            <CountdownTimer
                                                assignedAt={order.assignments?.find(a => a.action === 'assigned')?.created_at}
                                                durationMinutes={5}
                                                onExpire={() => router.reload({ only: ['orders'] })}
                                            />
                                        </div>

                                        {/* Customer & Address */}
                                        <div className="text-[11px] space-y-2 text-slate-600">
                                            <div className="flex items-start gap-1.5">
                                                <User className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="font-bold text-slate-700 capitalize">{address.receiver_name || address.name || 'Customer'}</span>
                                                    <span className="text-slate-400 ml-1.5">
                                                        (<a href={`tel:${address.receiver_phone || address.phone}`} className="text-indigo-600 hover:underline font-bold">
                                                            {address.receiver_phone || address.phone || 'N/A'}
                                                        </a>)
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-start gap-1.5">
                                                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                                                    <p className="capitalize">
                                                        {address.address_line_1 || address.address || '—'}
                                                        {address.address_line_2 && `, ${address.address_line_2}`}
                                                        <br />
                                                        <span className="font-bold">{address.city}, {address.state} - {address.pincode}</span>
                                                    </p>
                                                </div>
                                                <a 
                                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address.address_line_1 || ''} ${address.city || ''} ${address.pincode || ''}`)}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 border border-orange-200/50 px-2.5 py-1 rounded-md transition-all mt-0.5 cursor-pointer active:scale-95"
                                                >
                                                    Navigate
                                                </a>
                                            </div>
                                            <div className="flex justify-between items-center bg-white border border-slate-100 p-2 rounded-sm mt-2">
                                                <span className="font-bold text-slate-450 capitalize text-[9px] tracking-wider">Items: {order.items?.length || 0}</span>
                                                <span className="font-extrabold text-xs text-orange-600">₹{order.total}</span>
                                            </div>
                                        </div>

                                        {/* Accept / Reject */}
                                        <div className="flex gap-2 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => handleAcceptRequest(order.id)}
                                                className="flex-1 flex h-11 items-center justify-center gap-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-xs font-bold text-white transition-all cursor-pointer shadow-sm shadow-orange-600/10 active:scale-98"
                                            >
                                                <Check className="h-4 w-4" />
                                                <span>Accept Run</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRejectRequest(order.id)}
                                                className="flex h-11 px-4 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors cursor-pointer active:scale-98"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-8 text-center bg-slate-50/50 border border-dashed border-slate-200 rounded-lg">
                            <Bike className="h-8 w-8 text-slate-350 mb-2" />
                            <p className="text-xs font-bold text-slate-500">No new delivery requests</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">When the administrator assigns you deliveries, they'll show up here.</p>
                        </div>
                    )}
                </div>


                <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6">
                    <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                        <Bike className="h-4.5 w-4.5 text-blue-500 animate-pulse" />
                        My Active Deliveries ({activeDeliveries.length})
                    </h3>

                    {activeDeliveries.length > 0 ? (
                        <div className="space-y-6">
                            {activeDeliveries.map((order) => {
                                const address = order.shipping_address || {};
                                const sellerGroups = getSellerGroups(order.items || []);
                                const allPickedUp = (order.items || []).every(item => item.picked_up_at);
                                const totalItems = order.items?.length || 0;
                                const pickedItems = (order.items || []).filter(i => i.picked_up_at).length;

                                return (
                                    <div key={order.id} className="border border-slate-200 rounded-lg overflow-hidden bg-white">
                                        {/* Order Header */}
                                        <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <span className="font-mono text-xs font-black text-slate-800 uppercase">
                                                        #{order.order_number}
                                                    </span>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black capitalize tracking-wider ${
                                                            order.rider_status === 'on_the_way' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                                            order.rider_status === 'picking_up' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                                                            'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                                        }`}>
                                                            <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                                                                order.rider_status === 'on_the_way' ? 'bg-blue-500' :
                                                                order.rider_status === 'picking_up' ? 'bg-purple-500' :
                                                                'bg-emerald-500'
                                                            }`} />
                                                            {order.rider_status === 'on_the_way' ? 'On The Way' :
                                                             order.rider_status === 'picking_up' ? 'Picking Up' :
                                                             'Accepted'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="text-xs font-extrabold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-md border border-orange-100">
                                                    ₹{order.total}
                                                </span>
                                            </div>

                                            {/* Customer Info */}
                                            <div className="mt-3 flex items-start justify-between gap-3 text-[11px] text-slate-600">
                                                <div className="flex items-start gap-1.5 min-w-0">
                                                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                                                    <div className="min-w-0">
                                                        <span className="font-bold text-slate-700 capitalize">{address.receiver_name || 'Customer'}</span>
                                                        <span className="text-slate-400 ml-1.5">
                                                            (<a href={`tel:${address.receiver_phone || address.phone}`} className="text-indigo-600 hover:underline font-bold">
                                                                {address.receiver_phone || 'N/A'}
                                                            </a>)
                                                        </span>
                                                        <p className="capitalize mt-0.5 text-slate-500 leading-tight">
                                                            {address.address_line_1 || '—'}, <span className="font-bold text-slate-700">{address.city} - {address.pincode}</span>
                                                        </p>
                                                    </div>
                                                </div>
                                                <a 
                                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address.address_line_1 || ''} ${address.city || ''} ${address.pincode || ''}`)}`} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 border border-orange-200/50 px-2.5 py-1 rounded-md transition-all mt-0.5 cursor-pointer active:scale-95"
                                                >
                                                    Navigate
                                                </a>
                                            </div>
                                        </div>

                                        {/* ── Delivery Timeline (Compact) ── */}
                                        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/30">
                                            <DeliveryTimeline order={order} compact={true} />
                                        </div>

                                        {/* ── Seller-wise Pickup Checklist ── */}
                                        {['accepted', 'picking_up'].includes(order.rider_status) && (
                                            <div className="p-4 border-b border-slate-100">
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-[11px] font-extrabold text-slate-700 capitalize tracking-wider flex items-center gap-1.5">
                                                        <Package className="h-3.5 w-3.5 text-purple-500" />
                                                        Pickup Checklist
                                                    </h4>
                                                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                                        {pickedItems}/{totalItems} items
                                                    </span>
                                                </div>

                                                {/* Progress bar */}
                                                <div className="h-1.5 rounded-full bg-slate-100 mb-4 overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-gradient-to-r from-purple-500 to-orange-500 transition-all duration-500"
                                                        style={{ width: totalItems > 0 ? `${(pickedItems / totalItems) * 100}%` : '0%' }}
                                                    />
                                                </div>

                                                {/* Seller groups */}
                                                <div className="space-y-3">
                                                    {sellerGroups.map((group, gIdx) => {
                                                        const allGroupPicked = group.items.every(i => i.picked_up_at);
                                                        const sellerAddressStr = `${group.sellerProfile.address || ''} ${group.sellerProfile.city || ''} ${group.sellerProfile.pincode || ''}`;
                                                        const sellerMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sellerAddressStr)}`;
                                                        
                                                        return (
                                                            <div key={gIdx} className={`rounded-lg border p-3.5 transition-colors ${
                                                                allGroupPicked 
                                                                    ? 'border-emerald-200 bg-emerald-50/30'
                                                                    : 'border-slate-200 bg-white shadow-xs'
                                                            }`}>
                                                                {/* Seller header */}
                                                                <div className="flex items-center gap-2 mb-2.5">
                                                                    <div className={`h-7 w-7 rounded-lg flex items-center justify-center text-white text-[10px] font-black shrink-0 ${
                                                                        allGroupPicked ? 'bg-emerald-500' : 'bg-slate-500'
                                                                    }`}>
                                                                        {allGroupPicked ? <Check className="h-3.5 w-3.5" /> : <Store className="h-3.5 w-3.5" />}
                                                                    </div>
                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="text-[11px] font-extrabold text-slate-800 truncate capitalize">
                                                                            {group.sellerProfile.shop_name || group.seller?.name || 'Seller'}
                                                                        </p>
                                                                        <p className="text-[9px] text-slate-450 font-semibold flex items-center gap-1">
                                                                            <Phone className="h-2.5 w-2.5" />
                                                                            <a href={`tel:${group.seller?.mobile}`} className="hover:underline text-indigo-600 font-bold">
                                                                                {group.seller?.mobile || 'N/A'}
                                                                            </a>
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex items-center gap-1">
                                                                        {group.sellerProfile.address && (
                                                                            <a 
                                                                                href={sellerMapUrl}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                className="shrink-0 text-[8px] font-bold text-purple-600 bg-purple-50 hover:bg-purple-100 border border-purple-200/50 px-2 py-0.5 rounded transition-all cursor-pointer"
                                                                            >
                                                                                Navigate
                                                                            </a>
                                                                        )}
                                                                        {allGroupPicked && (
                                                                            <span className="text-[8px] font-black text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full capitalize">
                                                                                Collected
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                {/* Items */}
                                                                <div className="space-y-2.5 mt-2">
                                                                    {group.items.map(item => (
                                                                        <div key={item.id} className="flex items-center justify-between gap-2 border-t border-slate-50 pt-1.5">
                                                                            <div className="min-w-0 flex-1 flex items-center gap-2">
                                                                                <span className={`h-4.5 w-4.5 rounded flex items-center justify-center shrink-0 ${
                                                                                    item.picked_up_at 
                                                                                        ? 'bg-emerald-500 text-white'
                                                                                        : 'border border-slate-300 bg-white'
                                                                                }`}>
                                                                                    {item.picked_up_at && <Check className="h-3 w-3" />}
                                                                                </span>
                                                                                <span className={`text-[10px] font-semibold ${
                                                                                    item.picked_up_at ? 'text-slate-400 line-through' : 'text-slate-700'
                                                                                }`}>
                                                                                    {item.title} × {item.quantity}
                                                                                </span>
                                                                            </div>
                                                                            {!item.picked_up_at && (
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => handlePickupItem(order.id, item.id)}
                                                                                    className="shrink-0 text-[10px] font-extrabold text-orange-600 bg-orange-50 hover:bg-orange-105 px-3 py-1.5 rounded-md border border-orange-200 transition-colors cursor-pointer active:scale-95"
                                                                                >
                                                                                    Mark Picked
                                                                                </button>
                                                                            )}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        {/* ── Action Button Section ── */}
                                        <div className="p-4 bg-slate-50/50">
                                            {/* Status: accepted/picking_up → Show "On The Way" button */}
                                            {['accepted', 'picking_up'].includes(order.rider_status) && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleMarkOnTheWay(order.id)}
                                                    disabled={!allPickedUp}
                                                    className={`w-full flex h-12 items-center justify-center gap-2 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-98 ${
                                                        allPickedUp
                                                            ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/10'
                                                            : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                                    }`}
                                                >
                                                    <Truck className="h-4.5 w-4.5" />
                                                    {allPickedUp 
                                                        ? 'All Items Collected — Mark On The Way' 
                                                        : `Pick up all items first (${pickedItems}/${totalItems})`
                                                    }
                                                    {allPickedUp && <ArrowRight className="h-3.5 w-3.5" />}
                                                </button>
                                            )}

                                            {/* Status: on_the_way → Show "Deliver (OTP)" button */}
                                            {order.rider_status === 'on_the_way' && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setOtpError('');
                                                        setOtpModal({ open: true, orderId: order.id });
                                                    }}
                                                    className="w-full flex h-12 items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer shadow-sm shadow-emerald-600/10 active:scale-98"
                                                >
                                                    <ShieldCheck className="h-4.5 w-4.5" />
                                                    Deliver Order (Verify OTP)
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-8 text-center bg-slate-50/50 border border-dashed border-slate-200 rounded-lg">
                            <Package className="h-8 w-8 text-slate-350 mb-2" />
                            <p className="text-xs font-bold text-slate-500">No active runs in progress</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">Accepted delivery assignments will show up here to guide your route.</p>
                        </div>
                    )}
                </div>

                {/* DEDICATED RETURN PICKUPS SECTION */}
                <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6 mt-6">
                    <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                        <RefreshCw className="h-4.5 w-4.5 text-amber-500 animate-spin-slow" />
                        My Return Pickup Tasks ({returnRequests.filter(r => ['rider_assigned', 'picked_up'].includes(r.status)).length})
                    </h3>

                    {returnRequests.filter(r => ['rider_assigned', 'picked_up'].includes(r.status)).length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {returnRequests.filter(r => ['rider_assigned', 'picked_up'].includes(r.status)).map((ret) => {
                                const address = ret.order?.shipping_address || {};
                                return (
                                    <div key={ret.id} className="border border-slate-200 rounded-lg p-4 bg-slate-50/30 space-y-4">
                                        <div>
                                            <div className="flex justify-between items-start">
                                                <span className="font-mono text-xs font-black text-slate-850">
                                                    RETURN TASK #{ret.id}
                                                </span>
                                                <span className={`inline-flex items-center rounded px-2 py-0.5 text-[9px] font-black capitalize tracking-wider ${
                                                    ret.status === 'picked_up' ? 'bg-amber-50 text-amber-700' : 'bg-indigo-50 text-indigo-700'
                                                }`}>
                                                    {ret.status === 'picked_up' ? 'Picked Up' : 'Assigned'}
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Order Ref: #{ret.order?.order_number}</p>
                                        </div>

                                        {/* Customer details */}
                                        <div className="text-[11px] space-y-2 text-slate-650 font-semibold">
                                            <div className="flex items-start gap-1.5">
                                                <User className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="text-slate-800 font-bold capitalize">{ret.user?.name}</span>
                                                    <span className="text-slate-400 ml-1.5">
                                                        (<a href={`tel:${ret.user?.mobile}`} className="text-indigo-600 hover:underline font-bold">
                                                            {ret.user?.mobile}
                                                        </a>)
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-start gap-1.5">
                                                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                                                    <p className="capitalize">
                                                        {address.address_line_1 || '—'}
                                                        {address.address_line_2 && `, ${address.address_line_2}`}
                                                        <br />
                                                        <span className="font-bold text-slate-700">{address.city}, {address.state} - {address.pincode}</span>
                                                    </p>
                                                </div>
                                                <a 
                                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address.address_line_1 || ''} ${address.city || ''} ${address.pincode || ''}`)}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 border border-orange-200/50 px-2.5 py-1 rounded-md transition-all mt-0.5 cursor-pointer active:scale-95"
                                                >
                                                    Navigate
                                                </a>
                                            </div>

                                            {/* Books being returned */}
                                            <div className="bg-white border border-slate-100 p-2.5 rounded-lg space-y-1">
                                                <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Items to Collect:</p>
                                                {ret.items?.map((item) => (
                                                    <p key={item.id} className="text-xs font-bold text-slate-700 truncate">
                                                        {item.order_item?.title} (Qty: {item.quantity})
                                                    </p>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="pt-2">
                                            {ret.status === 'rider_assigned' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedReturn(ret);
                                                        setVerificationStatus('accepted');
                                                        setVerificationNotes('');
                                                        setShowReturnVerifyModal(true);
                                                    }}
                                                    className="w-full flex h-11 items-center justify-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-xs font-bold text-white transition-all cursor-pointer shadow-xs active:scale-98"
                                                >
                                                    <ShieldCheck className="h-4 w-4" />
                                                    <span>Verify & Collect Pickup</span>
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeliverReturnToSeller(ret.id)}
                                                    className="w-full flex h-11 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-98"
                                                >
                                                    <Check className="h-4 w-4" />
                                                    <span>Deliver back to Seller Shop</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-8 text-center bg-slate-50/50 border border-dashed border-slate-200 rounded-lg">
                            <RefreshCw className="h-8 w-8 text-slate-300 mb-2" />
                            <p className="text-xs font-bold text-slate-500">No return pickup tasks assigned</p>
                            <p className="text-[10px] text-slate-450 mt-0.5">When there are customer returns to collect, they'll show up here.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* OTP Verification Modal */}
            <OtpVerifyModal
                isOpen={otpModal.open}
                onClose={() => setOtpModal({ open: false, orderId: null })}
                onVerify={handleDeliverOrder}
                isLoading={isSubmitting}
                error={otpError}
            />

            {/* RIDER RETURN PICKUP VERIFICATION MODAL */}
            {showReturnVerifyModal && selectedReturn && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setShowReturnVerifyModal(false)} />
                    <form onSubmit={handleReturnVerifySubmit} className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
                        <div className="border-b border-slate-100 pb-2.5 flex justify-between items-start">
                            <div>
                                <h3 className="text-sm font-extrabold text-slate-900 font-serif">Doorstep Return Verification</h3>
                                <p className="text-[9px] text-slate-400 font-mono mt-0.5">Order Ref: #{selectedReturn.order?.order_number}</p>
                            </div>
                            <button type="button" onClick={() => setShowReturnVerifyModal(false)} className="text-slate-405 hover:text-slate-600 text-xs font-bold">Cancel</button>
                        </div>

                        {/* Items Checklist info alert */}
                        <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg text-[10px] text-amber-800 font-semibold leading-relaxed">
                            <p className="font-extrabold">Rider Checklist verification instruction:</p>
                            <ul className="list-disc pl-4 mt-1 space-y-0.5">
                                <li>Verify book ISBN & Edition match the requested items.</li>
                                <li>Check cover condition, pages missing, or damages.</li>
                                <li>Upload proof photos of the book condition.</li>
                            </ul>
                        </div>

                        {/* Items to verify list */}
                        <div className="space-y-2">
                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Items list to verify:</p>
                            {selectedReturn.items?.map((item) => (
                                <div key={item.id} className="p-2.5 bg-slate-50 border border-slate-150 rounded-lg text-xs font-semibold text-slate-700">
                                    <p className="font-bold text-slate-800">{item.order_item?.title}</p>
                                    <p className="text-[10px] text-slate-500 font-medium">Quantity: {item.quantity} · Reason: {item.reason}</p>
                                </div>
                            ))}
                        </div>

                        {/* Verification Action radio buttons */}
                        <div className="space-y-2">
                            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Verification Status *</label>
                            <div className="grid grid-cols-2 gap-3">
                                <label className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold cursor-pointer transition ${verificationStatus === 'accepted' ? 'bg-emerald-50/50 border-emerald-500 text-emerald-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
                                    <input
                                        type="radio"
                                        name="verification_status"
                                        value="accepted"
                                        checked={verificationStatus === 'accepted'}
                                        onChange={e => setVerificationStatus(e.target.value)}
                                        className="text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span>Accept Pickup</span>
                                </label>
                                <label className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold cursor-pointer transition ${verificationStatus === 'rejected' ? 'bg-rose-50/50 border-rose-500 text-rose-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
                                    <input
                                        type="radio"
                                        name="verification_status"
                                        value="rejected"
                                        checked={verificationStatus === 'rejected'}
                                        onChange={e => setVerificationStatus(e.target.value)}
                                        className="text-rose-600 focus:ring-rose-500"
                                    />
                                    <span>Reject Pickup</span>
                                </label>
                            </div>
                        </div>

                        {/* Upload Photos */}
                        <div className="space-y-1">
                            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Verification Photos (Condition Proof) *</label>
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleReturnVerifyChange}
                                className="w-full rounded border border-slate-200 bg-white p-2 text-xs text-slate-705 focus:outline-none focus:border-indigo-500"
                            />
                        </div>

                        {/* Verification Notes */}
                        <div className="space-y-1">
                            <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Condition Verification Notes *</label>
                            <textarea
                                value={verificationNotes}
                                onChange={e => {
                                    setVerificationNotes(e.target.value);
                                    if (verificationNotesError) setVerificationNotesError('');
                                }}
                                placeholder="E.g. Verified correct ISBN, condition matches description, book collected."
                                rows="3"
                                className={`w-full rounded border bg-white p-2.5 text-xs text-slate-705 focus:outline-none transition duration-150 ${
                                    verificationNotesError 
                                        ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-100' 
                                        : 'border-slate-200 focus:border-indigo-500'
                                }`}
                            />
                            {verificationNotesError && (
                                <p className="text-[10px] text-rose-500 font-bold mt-1">{verificationNotesError}</p>
                            )}
                        </div>

                        <div className="flex gap-2 pt-2 justify-end">
                            <button
                                type="button"
                                onClick={() => setShowReturnVerifyModal(false)}
                                className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 border border-slate-200 rounded-lg transition"
                            >
                                Close
                            </button>
                            <button
                                type="submit"
                                disabled={isReturnSubmitting}
                                className={`px-4 py-2 text-xs font-bold text-white rounded-lg transition shadow-xs disabled:opacity-75 ${verificationStatus === 'accepted' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}
                            >
                                {isReturnSubmitting ? 'Logging...' : 'Confirm Verification'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}

Dashboard.layout = page => <RiderLayout>{page}</RiderLayout>;

export default Dashboard;
