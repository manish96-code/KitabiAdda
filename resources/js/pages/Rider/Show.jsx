import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import RiderLayout from '@/layouts/RiderLayout';
import OtpVerifyModal from '@/components/OtpVerifyModal';
import DeliveryTimeline from '@/components/DeliveryTimeline';
import { 
    Package, Wallet, Clock, MapPin, Store, Phone, CheckCircle2, 
    ArrowLeft, Bike, AlertCircle, ShoppingBag, Eye, X, User,
    ShieldCheck, Truck, ArrowRight, Calendar, Star
} from 'lucide-react';

function Show({ rider, order }) {
    const [otpModal, setOtpModal] = useState({ open: false });
    const [otpError, setOtpError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const address = order.shipping_address || {};
    const totalItems = order.items?.length || 0;
    const pickedItems = (order.items || []).filter(i => i.picked_up_at).length;
    const allPickedUp = (order.items || []).every(item => item.picked_up_at);

    const isDelivered = order.rider_status === 'delivered';
    const isCancelled = order.rider_status === 'cancelled';
    const isRejected  = order.rider_status === 'rejected';
    const isActiveRun = ['accepted', 'picking_up', 'on_the_way'].includes(order.rider_status);

    const handlePickupItem = (itemId) => {
        router.post(route('rider.orders.pickupItem', { id: order.id, itemId }), {}, {
            preserveScroll: true,
        });
    };

    const handleMarkOnTheWay = () => {
        router.post(route('rider.orders.onTheWay', order.id), {}, {
            preserveScroll: true,
        });
    };

    const handleDeliverOrder = (otp) => {
        setIsSubmitting(true);
        setOtpError('');
        router.post(route('rider.orders.deliver', order.id), { otp }, {
            preserveScroll: true,
            onSuccess: () => {
                setOtpModal({ open: false });
                setIsSubmitting(false);
            },
            onError: (errors) => {
                setIsSubmitting(false);
                setOtpError(errors?.otp || errors?.error || 'Invalid OTP. Please try again.');
            }
        });
    };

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

    const sellerGroups = getSellerGroups(order.items || []);

    return (
        <>
            <Head title={`Ride Details #${order.order_number}`} />

            {/* Back Button and Header */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1.5">
                        <Link 
                            href={route('rider.history')}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-700 bg-white border border-slate-200/80 px-2.5 py-1 rounded-md transition-all animate-fade-in"
                        >
                            <ArrowLeft className="h-3 w-3" />
                            <span>Ride History</span>
                        </Link>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                        <span>Ride Details</span>
                        <span className="font-mono font-black text-slate-400">#{order.order_number}</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Review customer delivery details, cash payouts, and manage seller pickups.
                    </p>
                </div>

                <div>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                        isDelivered ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        isCancelled ? 'bg-red-50 text-red-700 border border-red-200' :
                        isRejected  ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        'bg-blue-50 text-blue-700 border border-blue-200 animate-pulse'
                    }`}>
                        <span className={`h-2 w-2 rounded-full ${
                            isDelivered ? 'bg-emerald-500' :
                            isCancelled ? 'bg-red-500' :
                            isRejected  ? 'bg-rose-500' :
                            'bg-blue-500'
                        }`} />
                        Status: {(order.rider_status || 'Pending').toUpperCase()}
                    </span>
                </div>
            </div>

            {/* Rejected Order Banner */}
            {isRejected && (
                <div className="mb-6 flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4">
                    <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-extrabold text-rose-700">You Declined This Order</p>
                        <p className="text-xs text-rose-500 mt-0.5">
                            You had rejected this delivery request. It was re-assigned to another rider or is pending re-assignment by admin. No payout applies.
                        </p>
                    </div>
                </div>
            )}

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Column: Delivery details & Checklist */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* Delivery Timeline Tracker */}
                    <div className="bg-white rounded-lg border border-slate-200 p-5">
                        <h3 className="text-xs font-bold text-slate-500 capitalize tracking-wider mb-4 flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-slate-400" />
                            Delivery Run Timeline
                        </h3>
                        <DeliveryTimeline order={order} />
                    </div>

                    {/* Customer Drop-off & Address details */}
                    <div className="bg-white rounded-lg border border-slate-200 p-5">
                        <h3 className="text-xs font-bold text-slate-500 capitalize tracking-wider mb-4 flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 text-indigo-500" />
                            Customer Information & Drop-off Location
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1 text-slate-600 text-xs">
                                <p className="font-bold text-slate-800 text-sm capitalize">
                                    {address.receiver_name || address.name || 'Recipient'}
                                </p>
                                <p className="font-semibold flex items-center gap-1">
                                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                                    <a href={`tel:${address.receiver_phone || address.phone}`} className="text-indigo-600 hover:underline font-bold">
                                        {address.receiver_phone || address.phone || 'N/A'}
                                    </a>
                                </p>
                            </div>
                            <div className="space-y-1 text-slate-600 text-xs sm:border-l sm:border-slate-100 sm:pl-4">
                                <p className="text-slate-450 capitalize text-[9px] font-black tracking-wider">Drop-off Address</p>
                                <p className="capitalize font-semibold text-slate-700">
                                    {address.address_line_1 || address.address || '—'}
                                    {address.address_line_2 && `, ${address.address_line_2}`}
                                </p>
                                <p className="font-extrabold text-slate-900 mt-1">
                                    {address.city}, {address.state} - {address.pincode}
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-100/60 flex flex-col sm:flex-row gap-2.5">
                            <a 
                                href={`tel:${address.receiver_phone || address.phone}`}
                                className="flex-1 flex h-11 items-center justify-center gap-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/40 text-xs font-bold text-indigo-700 py-2.5 px-4 transition-all cursor-pointer active:scale-98"
                            >
                                <Phone className="h-4 w-4" />
                                <span>Call Customer</span>
                            </a>
                            <a 
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address.address_line_1 || ''} ${address.city || ''} ${address.pincode || ''}`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 text-xs font-bold text-orange-700 py-2.5 px-4 transition-all cursor-pointer active:scale-98"
                            >
                                <MapPin className="h-4 w-4" />
                                <span>Navigate Drop-off</span>
                            </a>
                        </div>
                    </div>

                    {/* Sellers Checklist */}
                    <div className="bg-white rounded-lg border border-slate-200 p-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                            <h3 className="text-xs font-bold text-slate-500 capitalize tracking-wider flex items-center gap-1.5">
                                <Store className="h-4 w-4 text-purple-500" />
                                Sellers Pickup Checklist
                            </h3>
                            <span className="text-[10px] font-extrabold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                                {pickedItems}/{totalItems} Items Picked
                            </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="h-1.5 rounded-full bg-slate-100 mb-5 overflow-hidden">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-500"
                                style={{ width: totalItems > 0 ? `${(pickedItems / totalItems) * 100}%` : '0%' }}
                            />
                        </div>

                        {/* Seller Groups */}
                        <div className="space-y-4">
                            {sellerGroups.map((group, gIdx) => {
                                const allGroupPicked = group.items.every(i => i.picked_up_at);
                                return (
                                    <div key={gIdx} className={`rounded-lg border p-4 transition-colors ${
                                        allGroupPicked ? 'border-emerald-200 bg-emerald-50/10' : 'border-slate-200 bg-white'
                                    }`}>
                                        {/* Seller info header */}
                                        <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100/50">
                                            <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-white shrink-0 ${
                                                allGroupPicked ? 'bg-emerald-500' : 'bg-slate-500'
                                            }`}>
                                                {allGroupPicked ? <CheckCircle2 className="h-4 w-4" /> : <Store className="h-4 w-4" />}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs font-extrabold text-slate-800 truncate capitalize">
                                                    {group.sellerProfile.shop_name || group.seller?.name || 'Seller'}
                                                </p>
                                                <p className="text-[10px] text-slate-450 font-semibold flex items-center gap-1 mt-0.5">
                                                    <Phone className="h-3 w-3" />
                                                    <a href={`tel:${group.seller?.mobile}`} className="hover:underline text-indigo-600 font-bold">
                                                        {group.seller?.mobile || 'N/A'}
                                                    </a>
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                {group.sellerProfile.address && (
                                                    <a 
                                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${group.sellerProfile.address || ''} ${group.sellerProfile.city || ''} ${group.sellerProfile.pincode || ''}`)}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="shrink-0 text-[10px] font-bold text-purple-600 bg-purple-50 hover:bg-purple-100 border border-purple-200/50 px-2.5 py-1 rounded transition-all cursor-pointer"
                                                    >
                                                        Navigate
                                                    </a>
                                                )}
                                                {allGroupPicked && (
                                                    <span className="text-[9px] font-black text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full capitalize tracking-wider animate-fade-in">
                                                        Collected
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Books list */}
                                        <div className="space-y-2">
                                            {group.items.map(item => (
                                                <div key={item.id} className="flex items-center justify-between gap-3 text-xs">
                                                    <div className="min-w-0 flex-1 flex items-center gap-2.5">
                                                        <span className={`h-4.5 w-4.5 rounded flex items-center justify-center shrink-0 ${
                                                            item.picked_up_at 
                                                                ? 'bg-emerald-500 text-white'
                                                                : 'border border-slate-300 bg-white'
                                                        }`}>
                                                            {item.picked_up_at && <CheckCircle2 className="h-3 w-3" />}
                                                        </span>
                                                        <span className={`font-semibold ${
                                                            item.picked_up_at ? 'text-slate-400 line-through' : 'text-slate-700'
                                                        }`}>
                                                            {item.title} × {item.quantity}
                                                        </span>
                                                    </div>
                                                    {!item.picked_up_at && ['accepted', 'picking_up'].includes(order.rider_status) && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handlePickupItem(item.id)}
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

                </div>

                {/* Right Column: Payout card & Active Actions */}
                <div className="space-y-6">
                    
                    {/* Collection & Payout details — hidden for rejected orders */}
                    {!isRejected && (
                    <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-4">
                        <h3 className="text-xs font-bold text-slate-500 capitalize tracking-wider flex items-center gap-1.5">
                            <Wallet className="h-4 w-4 text-emerald-500" />
                            Payout & Collection
                        </h3>

                        <div className="text-xs space-y-2 pb-2">
                            <div className="flex justify-between">
                                <span className="text-slate-450 font-semibold">Payment Mode:</span>
                                <span className="font-extrabold text-slate-800 capitalize">{order.payment?.payment_method || 'Online'}</span>
                            </div>
                            {/* Show amount only for COD */}
                            {order.payment?.payment_method === 'cod' && (
                            <div className="flex justify-between">
                                <span className="text-slate-450 font-semibold">Order Total Value:</span>
                                <span className="font-extrabold text-slate-800">₹{order.total}</span>
                            </div>
                            )}
                            {order.delivered_at && (
                                <div className="flex justify-between">
                                    <span className="text-slate-450 font-semibold">Delivered On:</span>
                                    <span className="font-bold text-slate-600 flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />
                                        {new Date(order.delivered_at).toLocaleDateString('en-IN', {
                                            day: 'numeric', month: 'short'
                                        })}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Large incentive details */}
                        <div className="border-t border-slate-100 pt-4 space-y-3">
                            <div className="rounded-lg bg-slate-50 border border-slate-100 p-3 text-center">
                                {order.payment?.payment_method === 'cod' ? (
                                    <>
                                        <p className="text-[10px] font-bold capitalize tracking-wider text-slate-450">
                                            {isDelivered ? 'Cash Collected' : 'Cash to Collect'}
                                        </p>
                                        <p className="text-xl font-extrabold mt-1 text-amber-600">
                                            ₹{order.total}
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text font-extrabold mt-1 text-emerald-600">
                                            Prepaid
                                        </p>
                                    </>
                                )}
                            </div>
                            <div className="rounded-lg bg-emerald-50/50 border border-emerald-100 p-3 text-center">
                                <p className="text-[10px] font-black capitalize tracking-wider text-emerald-600">Your Run Payout</p>
                                <p className="text-xl font-black text-emerald-700 mt-1">₹50.00</p>
                            </div>
                        </div>
                    </div>
                    )}

                    {/* Customer Review for this delivery */}
                    {order.rider_review && (
                        <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-3">
                            <h3 className="text-xs font-bold text-slate-500 capitalize tracking-wider flex items-center gap-1.5">
                                <Star className="h-4 w-4 text-amber-500" />
                                Customer Review
                            </h3>
                            <div className="rounded-lg bg-amber-50/50 border border-amber-100 p-4 space-y-2.5">
                                <div className="flex items-center gap-0.5">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`h-4 w-4 ${i < order.rider_review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                        />
                                    ))}
                                    <span className="text-xs font-extrabold text-slate-700 ml-1.5">{order.rider_review.rating}/5</span>
                                </div>
                                {order.rider_review.comment && (
                                    <p className="text-[11px] text-slate-600 italic leading-relaxed">
                                        "{order.rider_review.comment}"
                                    </p>
                                )}
                                <p className="text-[9px] text-slate-400 font-medium">
                                    {new Date(order.rider_review.created_at).toLocaleDateString('en-IN', {
                                        day: 'numeric', month: 'short', year: 'numeric'
                                    })}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Active Run Actions — only if order is in progress and not rejected */}
                    {isActiveRun && !isRejected && (
                        <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-3">
                            <h3 className="text-xs font-bold text-slate-500 capitalize tracking-wider flex items-center gap-1.5">
                                <Bike className="h-4 w-4 text-blue-500" />
                                Manage Run Status
                            </h3>
                            <p className="text-[10px] text-slate-400">
                                Update the status of this delivery run as you make progress on the road.
                            </p>

                            {/* Status accepted/picking_up → Mark On The Way */}
                            {['accepted', 'picking_up'].includes(order.rider_status) && (
                                <button
                                    type="button"
                                    onClick={handleMarkOnTheWay}
                                    disabled={!allPickedUp}
                                    className={`w-full flex h-12 items-center justify-center gap-2 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-98 ${
                                        allPickedUp
                                            ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/10'
                                            : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                    }`}
                                >
                                    <Truck className="h-4.5 w-4.5" />
                                    {allPickedUp 
                                        ? 'Mark On The Way' 
                                        : `Pick up items (${pickedItems}/${totalItems})`
                                    }
                                    {allPickedUp && <ArrowRight className="h-3.5 w-3.5" />}
                                </button>
                            )}

                            {/* Status on_the_way → Deliver Order */}
                            {order.rider_status === 'on_the_way' && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setOtpError('');
                                        setOtpModal({ open: true });
                                    }}
                                    className="w-full flex h-12 items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer shadow-sm shadow-emerald-600/10 active:scale-98"
                                >
                                    <ShieldCheck className="h-4.5 w-4.5" />
                                    Verify OTP & Deliver
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>
                    )}

                </div>

            </div>

            {/* OTP Verification Modal */}
            <OtpVerifyModal
                isOpen={otpModal.open}
                onClose={() => setOtpModal({ open: false })}
                onVerify={handleDeliverOrder}
                isLoading={isSubmitting}
                error={otpError}
            />
        </>
    );
}

Show.layout = page => <RiderLayout>{page}</RiderLayout>;

export default Show;
