import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../layouts/AdminLayout';
import { formatCurrency, getImageUrl } from '../../../utils/helpers';
import { ArrowLeft, User, MapPin, CreditCard, ShoppingBag, Store, Info, Clock, Bike, RefreshCw, XCircle, AlertTriangle, CheckCircle2, Pin, Truck, FileText, Download, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';
import DeliveryTimeline from '../../../components/DeliveryTimeline';
import OrderBillingSummary from '../../../components/OrderBillingSummary';


export default function Show({ order, riders = [], customerPincode = null, sellerPincodes = [], isEligibleForRiderDelivery = true }) {
    const [isEditingRider, setIsEditingRider] = useState(false);
    const [selectedRiderId, setSelectedRiderId] = useState(order.rider_id || '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Find the selected rider object to show pincode warnings
    const selectedRider = riders.find(r => String(r.id) === String(selectedRiderId));
    const selectedRiderHasWarning = selectedRider && !selectedRider.pincode_match;
    const [processingRefund, setProcessingRefund] = useState(false);

    // Shiprocket Integration state
    const [trackingInfo, setTrackingInfo] = useState(null);
    const [isLoadingTracking, setIsLoadingTracking] = useState(false);
    const [trackingError, setTrackingError] = useState(null);
    const [isShiprocketSubmitting, setIsShiprocketSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState(
        order.shiprocket_order_id
            ? 'shiprocket'
            : (order.rider ? 'rider' : (isEligibleForRiderDelivery ? 'rider' : 'shiprocket'))
    );

    const handleSendToShiprocket = () => {
        setIsShiprocketSubmitting(true);
        router.post(route('admin.orders.shiprocketCreate', order.id), {}, {
            preserveScroll: true,
            onFinish: () => setIsShiprocketSubmitting(false),
        });
    };

    const handleAssignShiprocketAwb = () => {
        setIsShiprocketSubmitting(true);
        router.post(route('admin.orders.shiprocketAwb', order.id), {}, {
            preserveScroll: true,
            onFinish: () => setIsShiprocketSubmitting(false),
        });
    };

    const fetchTrackingData = async () => {
        setIsLoadingTracking(true);
        setTrackingError(null);
        try {
            const response = await fetch(route('admin.orders.shiprocketTrack', order.id));
            if (!response.ok) {
                throw new Error('Failed to fetch tracking details');
            }
            const data = await response.json();
            setTrackingInfo(data.tracking_data);
        } catch (err) {
            setTrackingError(err.message || 'Error fetching tracking details');
        } finally {
            setIsLoadingTracking(false);
        }
    };

    const handleProcessRefund = () => {
        if (!confirm('Are you sure you want to process the refund for this order?')) {
            return;
        }
        setProcessingRefund(true);
        router.post(route('admin.orders.refund', order.id), {}, {
            preserveScroll: true,
            onFinish: () => setProcessingRefund(false),
        });
    };

    useEffect(() => {
        if (!order?.id) return;

        const channel = window.Echo?.private('admin.orders');
        if (channel) {
            channel.listen('.rider.accepted', (data) => {
                if (data.order_id === order.id) {
                    toast.success(data.message || `Rider ${data.rider_name} accepted order #${data.order_number}!`, {
                        duration: 5000,
                        icon: '🚴',
                    });
                    router.reload();
                }
            });

            channel.listen('.order.status.updated', (data) => {
                if (data.order_id === order.id) {
                    toast.success(data.admin_message || data.message || `Order #${data.order_number} status updated!`, {
                        duration: 5000,
                    });
                    router.reload();
                }
            });

            channel.listen('.rider.online.changed', (data) => {
                const status = data.is_online ? 'online' : 'offline';
                toast(`Rider ${data.rider_name} is now ${status}`, {
                    duration: 3000,
                    icon: data.is_online ? '🟢' : '⚪',
                });
                router.reload({ only: ['riders'] });
            });
        }

        return () => {
            if (window.Echo) {
                window.Echo.leave('admin.orders');
            }
        };
    }, [order?.id]);

    const handleAssignRider = (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        router.post(route('admin.orders.assignRider', order.id), {
            rider_id: selectedRiderId || null
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setIsEditingRider(false);
                setIsSubmitting(false);
            },
            onError: () => {
                setIsSubmitting(false);
                toast.error('Failed to update rider assignment.');
            }
        });
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'delivered':
                return 'bg-emerald-100 text-emerald-800';
            case 'cancelled':
                return 'bg-rose-100 text-rose-800';
            case 'pending':
                return 'bg-amber-100 text-amber-800';
            default:
                return 'bg-blue-100 text-blue-800';
        }
    };

    const customer = order.user || {};
    const address = order.shipping_address || {};
    const payment = order.payment || {};
    const items = order.items || [];
    const mrpTotal = items.reduce((sum, item) => sum + parseFloat(item.mrp || item.selling_price) * item.quantity, 0) || 0;
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0) || 0;

    // Calculate commission splits from database values
    const adminCommissionTotal = items.reduce((sum, item) => sum + parseFloat(item.admin_commission_amount || 0), 0);
    const sellerPayoutsTotal = items.reduce((sum, item) => sum + parseFloat(item.seller_earning || 0), 0);

    // Group items by seller
    const groupedItems = items.reduce((acc, item) => {
        const book = item.book || {};
        const sellerUser = book.seller || {};
        const sellerId = sellerUser.id || 'individual';
        if (!acc[sellerId]) {
            acc[sellerId] = {
                sellerUser,
                sellerProfile: sellerUser.seller || {},
                items: [],
                totalSellerEarning: 0,
                totalAdminCommission: 0,
            };
        }
        acc[sellerId].items.push(item);
        acc[sellerId].totalSellerEarning += parseFloat(item.seller_earning || 0);
        acc[sellerId].totalAdminCommission += parseFloat(item.admin_commission_amount || 0);
        return acc;
    }, {});
    const sellerGroups = Object.values(groupedItems);

    return (
        <div className="space-y-6 text-slate-700">
            <Head title={`Order #${order.order_number} Details`} />

            {/* Back Navigation & Page Title */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 gap-4">
                <div className="space-y-1">
                    <Link
                        href={route('admin.orders')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Orders List
                    </Link>
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        Order Details: <span className="font-mono text-primary">#{order.order_number}</span>
                    </h2>
                </div>
                <div className="flex items-center gap-2.5">
                    <a
                        href={route('admin.orders.invoice', order.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-200 bg-white text-slate-650 hover:bg-slate-50 transition shadow-sm no-underline"
                    >
                        <FileText className="h-3.5 w-3.5 text-slate-500" />
                        <span>View Invoice</span>
                    </a>
                    <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-bold capitalize ${getStatusClass(order.status)}`}>
                        {order.status}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">{formatDate(order.created_at)}</span>
                </div>
            </div>

            {/* Grid for Customer info, Shipping address, and Payment details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

                {/* 1. Customer Details (Who Bought) */}
                <div className="border border-slate-200 rounded-lg p-5 bg-white space-y-4">
                    <h3 className="text-xs font-bold capitalize text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <User className="h-4 w-4 text-primary" />
                        Customer Info (Purchaser)
                    </h3>
                    <div className="text-xs space-y-2 leading-relaxed">
                        <p><span className="text-slate-400 font-bold">Name:</span> <span className="font-extrabold text-slate-800 capitalize">{customer.name || 'Unknown User'}</span></p>
                        <p><span className="text-slate-400 font-bold">Email:</span> <span className="font-bold text-slate-850">{customer.email}</span></p>
                        <p><span className="text-slate-400 font-bold">Phone:</span> <span className="font-bold text-slate-850">{customer.mobile || 'N/A'}</span></p>
                    </div>
                </div>

                {/* 2. Shipping Address */}
                <div className="border border-slate-200 rounded-lg p-5 bg-white space-y-4">
                    <h3 className="text-xs font-bold capitalize text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <MapPin className="h-4 w-4 text-primary" />
                        Delivery Shipping Address
                    </h3>
                    <div className="text-xs space-y-1.5 leading-relaxed">
                        <p className="font-extrabold text-slate-800 capitalize">{address.receiver_name}</p>
                        <p className="text-slate-500">Phone: {address.receiver_phone}</p>
                        <p className="text-slate-600 font-medium">
                            {address.address_line_1}
                            {address.address_line_2 && `, ${address.address_line_2}`}
                            <br />
                            <span className="capitalize">{address.city}, {address.state}</span> — <span className="font-mono font-bold text-slate-700">{address.pincode}</span>
                        </p>
                    </div>
                </div>

                {/* 3. Payment Info */}
                <div className="border border-slate-200 rounded-lg p-5 bg-white space-y-4">
                    <h3 className="text-xs font-bold capitalize text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <CreditCard className="h-4 w-4 text-primary" />
                        Payment & Invoice Logs
                    </h3>
                    <div className="text-xs space-y-2.5 leading-relaxed">
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400 font-bold">Method:</span>
                            <span className="font-extrabold text-slate-800 capitalize">{payment.payment_method || 'cod'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400 font-bold">Status:</span>
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold capitalize ${payment.payment_status === 'success'
                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                : payment.payment_status === 'refunded'
                                    ? 'bg-rose-50 text-rose-600 border border-rose-100'
                                    : 'bg-amber-50 text-amber-600 border border-amber-100'
                                }`}>
                                {payment.payment_status || 'pending'}
                            </span>
                        </div>
                        {payment.transaction_id && (
                            <div className="bg-slate-50 p-2 rounded border border-slate-150 text-[10px] font-mono">
                                <p className="text-slate-400 font-semibold mb-0.5">Transaction ID:</p>
                                <p className="font-bold text-slate-700 truncate">{payment.transaction_id}</p>
                            </div>
                        )}
                        {order.status === 'cancelled' && payment.payment_method === 'online' && (
                            <div className="border-t border-slate-100 pt-2.5 space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-400 font-bold">Refund:</span>
                                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold capitalize ${payment.payment_status === 'refunded' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-orange-50 text-orange-600 border border-orange-100'
                                        }`}>
                                        {payment.payment_status === 'refunded' ? 'Refunded' : 'Refund Pending'}
                                    </span>
                                </div>
                                {payment.payment_status !== 'refunded' && (
                                    <button
                                        type="button"
                                        onClick={handleProcessRefund}
                                        disabled={processingRefund}
                                        className="w-full flex h-8 items-center justify-center gap-1.5 rounded bg-rose-600 text-[10px] font-bold text-white hover:bg-rose-700 transition-all cursor-pointer disabled:opacity-50 mt-1"
                                    >
                                        {processingRefund ? 'Refunding...' : 'Process Refund'}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* Billing breakdown & items list details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                {/* Items and Sellers List (Left 8 grids) */}
                <div className="lg:col-span-8 border border-slate-200 rounded-lg bg-white p-5 space-y-4">
                    <h3 className="text-xs font-bold capitalize text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <ShoppingBag className="h-4 w-4 text-primary" />
                        Books Purchased & Fulfillment Sellers
                    </h3>

                    <div className="divide-y divide-slate-100 space-y-6">
                        {sellerGroups.map((group, idx) => {
                            const { sellerUser, sellerProfile, items: groupItems, totalSellerEarning, totalAdminCommission } = group;
                            return (
                                <div key={sellerUser.id || idx} className={`flex flex-col sm:flex-row justify-between items-start gap-6 ${idx > 0 ? 'pt-6' : ''}`}>

                                    {/* Books list for this seller */}
                                    <div className="flex-1 min-w-0 space-y-4 w-full">
                                        {groupItems.map((item, itemIdx) => {
                                            const book = item.book || {};
                                            const details = item.book_details || {};
                                            const coverImage = details.cover_image || book.images?.find(img => img.is_cover) || book.images?.[0];
                                            const imageUrl = getImageUrl(coverImage);
                                            return (
                                                <div key={item.id} className={`flex gap-4 items-start ${itemIdx > 0 ? 'pt-4 border-t border-slate-100' : ''}`}>
                                                    <div className="h-16 w-12 shrink-0 rounded bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-0.5">
                                                        {imageUrl ? (
                                                            <img src={imageUrl} alt={item.title} className="max-h-full max-w-full object-contain" />
                                                        ) : (
                                                            <div className="text-[9px] text-slate-400">No Image</div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 flex-1 space-y-1">
                                                        <span className="inline-flex bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[8px] font-bold capitalize tracking-wider">
                                                            {details.category_name || 'Book'}
                                                        </span>
                                                        <p className="text-xs font-bold text-slate-800 truncate">{item.title}</p>
                                                        <p className="text-[10px] text-slate-400">by {item.author}</p>

                                                        <div className="flex items-center gap-3 text-[10px] text-slate-500 pt-1">
                                                            <span>Price: <span className="text-slate-850 font-bold">{formatCurrency(item.selling_price)}</span></span>
                                                            {(() => {
                                                                const commPercent = parseFloat(item.admin_commission_percent ?? 30.00);
                                                                const originalPrice = commPercent < 100
                                                                    ? parseFloat(item.seller_earning) / (1 - commPercent / 100)
                                                                    : parseFloat(item.selling_price);
                                                                if (originalPrice > parseFloat(item.selling_price) + 0.01) {
                                                                    return (
                                                                        <span className="text-[9px] line-through text-slate-400" title={`Original Seller Price: ${formatCurrency(originalPrice)}`}>
                                                                            {formatCurrency(originalPrice)}
                                                                        </span>
                                                                    );
                                                                }
                                                                return null;
                                                            })()}
                                                            <span>Qty: <span className="text-slate-850 font-bold">{item.quantity}</span></span>
                                                            <span>Total: <span className="text-primary font-extrabold">{formatCurrency(item.selling_price * item.quantity)}</span></span>
                                                        </div>
                                                        <div className="text-[9px] text-slate-400 font-medium pt-0.5">
                                                            Payout: <span className="text-slate-600 font-semibold">{formatCurrency(item.seller_earning)}</span> &bull; Comm. ({item.admin_commission_percent}%): <span className="text-slate-600 font-semibold">{formatCurrency(item.admin_commission_amount)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Seller Info column (Who Sold It & Bank Transfer details) */}
                                    <div className="w-full sm:w-64 bg-slate-50/50 border border-slate-150 p-3.5 rounded-lg text-[10px] text-slate-600 leading-normal space-y-2 shrink-0">
                                        <div className="flex items-center gap-1.5 text-[10px] text-slate-800 font-extrabold capitalize tracking-wider mb-1 border-b border-slate-200/50 pb-1">
                                            <Store className="h-3.5 w-3.5 text-primary" />
                                            <span>Seller Details</span>
                                        </div>
                                        <p><span className="text-slate-455 font-bold">Shop Name:</span> <span className="font-extrabold text-slate-800 capitalize">{sellerProfile.shop_name || 'Individual Seller'}</span></p>
                                        <p><span className="text-slate-455 font-bold">Owner Name:</span> <span className="font-bold text-slate-800 capitalize">{sellerUser.name || 'N/A'}</span></p>
                                        <p><span className="text-slate-455 font-bold">Contact:</span> <span className="font-bold text-slate-800">{sellerUser.mobile || 'N/A'}</span></p>

                                        {/* Total Payout Earning for this seller */}
                                        <div className="bg-primary/10 border border-primary/20 p-2 rounded-lg text-slate-700 mt-2 space-y-1">
                                            <div className="flex justify-between items-center">
                                                <span className="font-bold text-primary">Total Net Payout:</span>
                                                <span className="font-black text-primary text-xs">{formatCurrency(totalSellerEarning)}</span>
                                            </div>
                                            <p className="text-[8px] text-slate-400 font-semibold leading-none">(Total Commission: {formatCurrency(totalAdminCommission)})</p>
                                        </div>

                                        {/* Seller's registered Bank Details */}
                                        {sellerProfile.bank_account ? (
                                            <div className="bg-white border border-slate-200 p-2.5 rounded-lg text-[9px] text-slate-600 leading-tight space-y-1">
                                                <p className="font-extrabold text-slate-700 capitalize tracking-wider text-[8px] border-b border-slate-100 pb-0.5">Bank Payout Info</p>
                                                <p><span className="text-slate-400 font-semibold">Bank Name:</span> <span className="font-bold text-slate-800">{sellerProfile.bank_name}</span></p>
                                                <p><span className="text-slate-400 font-semibold">A/C Holder:</span> <span className="font-bold text-slate-800 capitalize">{sellerProfile.account_holder_name || sellerUser.name}</span></p>
                                                <p><span className="text-slate-400 font-semibold">A/C No:</span> <span className="font-mono font-bold text-slate-800">{sellerProfile.bank_account}</span></p>
                                                <p><span className="text-slate-400 font-semibold">IFSC Code:</span> <span className="font-mono font-bold text-slate-850">{sellerProfile.ifsc_code}</span></p>
                                            </div>
                                        ) : (
                                            <div className="bg-amber-50 text-amber-700 border border-amber-100 p-2 rounded-lg text-[8px] font-semibold text-center">
                                                Bank Details Not Updated by Seller
                                            </div>
                                        )}
                                    </div>

                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Billing & Logistics Column (Right 4 grids) */}
                <div className="lg:col-span-4 space-y-6">

                    {/* Logistics & Rider Assignment Panel */}
                    <div className="border border-slate-200 rounded-lg bg-white p-5 space-y-4">
                        <h3 className="text-xs font-bold capitalize text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                            <Bike className="h-4 w-4 text-primary" />
                            Logistics & Delivery Assignment
                        </h3>
                        {order.status === 'cancelled' ? (
                            <div className="text-center py-6 space-y-2 border border-slate-100 rounded-xl bg-slate-50/50">
                                <div className="mx-auto h-12 w-12 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500">
                                    <XCircle className="h-6 w-6" />
                                </div>
                                <div className="space-y-1 max-w-[200px] mx-auto">
                                    <p className="text-xs font-bold text-slate-800">Order Cancelled</p>
                                    <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                                        Rider assignment is disabled for cancelled orders.
                                    </p>
                                </div>
                            </div>
                        ) : !isEditingRider && order.rider ? (
                            /* Case A: Rider is Assigned and we are not editing */
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 p-3 bg-orange-50/50 rounded-lg border border-orange-100/50">
                                    <div className="h-10 w-10 rounded-lg bg-orange-500 text-white flex items-center justify-center font-black text-sm shadow-md shrink-0">
                                        {order.rider.user?.name ? order.rider.user.name.substring(0, 2).toUpperCase() : 'RD'}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5 justify-between">
                                            <p className="text-xs font-extrabold text-slate-800 capitalize truncate">
                                                {order.rider.user?.name || 'Assigned Rider'}
                                            </p>
                                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[8px] font-black capitalize tracking-wider shrink-0 ${order.rider_status === 'delivered'
                                                ? 'bg-emerald-50 text-emerald-750 border border-emerald-200'
                                                : order.rider_status === 'accepted'
                                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                                    : order.rider_status === 'rejected'
                                                        ? 'bg-rose-50 text-rose-700 border border-rose-100'
                                                        : 'bg-amber-50 text-amber-700 border border-amber-100'
                                                }`}>
                                                {order.rider_status || 'pending'}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-slate-500 mt-0.5 capitalize truncate">
                                            {order.rider.vehicle_type} • <span className="font-mono font-bold capitalize text-slate-600">{order.rider.vehicle_number}</span>
                                        </p>
                                    </div>
                                </div>

                                {/* Compact Delivery Timeline */}
                                <div className="border-t border-slate-100 pt-4 pb-1">
                                    <p className="text-[10px] font-extrabold capitalize tracking-wider text-slate-400 mb-3 flex items-center gap-1">
                                        <Clock className="h-3 w-3 text-primary animate-pulse" />
                                        Live Delivery Progress
                                    </p>
                                    <DeliveryTimeline order={order} compact={true} />
                                </div>

                                <div className="text-[10px] space-y-2 border-t border-slate-100 pt-3">
                                    <div className="flex justify-between">
                                        <span className="text-slate-400 font-bold">Contact Number:</span>
                                        <span className="font-bold text-slate-750">{order.rider.user?.mobile || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400 font-bold">License Number:</span>
                                        <span className="font-mono font-bold text-slate-700 capitalize">{order.rider.driving_license_no || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400 font-bold">Pincode Reach:</span>
                                        <span className="font-mono font-bold text-slate-700">{order.rider.pincode || 'N/A'}</span>
                                    </div>
                                </div>

                                {order.rider_status !== 'delivered' && order.status !== 'cancelled' && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedRiderId(order.rider_id || '');
                                            setIsEditingRider(true);
                                        }}
                                        className="w-full flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-805 hover:border-slate-350 transition-all cursor-pointer"
                                    >
                                        <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                                        <span>Reassign / Change Rider</span>
                                    </button>
                                )}
                            </div>
                        ) : order.shiprocket_order_id ? (
                            /* Case B: Sent to Shiprocket */
                            <div className="space-y-4">
                                <div className="border border-indigo-150 rounded-xl bg-gradient-to-b from-indigo-50/20 to-white p-4 space-y-4">
                                    <div className="flex items-center gap-2 border-b border-indigo-50 pb-2.5">
                                        <Truck className="h-4.5 w-4.5 text-indigo-600" />
                                        <div>
                                            <h4 className="text-xs font-bold text-slate-800 leading-none">Shiprocket Shipping</h4>
                                            <span className="text-[8px] text-slate-400 font-semibold tracking-wider uppercase">Inter-city Logistics</span>
                                        </div>
                                    </div>

                                    {!order.awb_code ? (
                                        /* Case 2: Assign AWB */
                                        <div className="space-y-3">
                                            <div className="bg-slate-50 p-2.5 rounded border border-slate-150 text-[10px] space-y-1">
                                                <p className="flex justify-between">
                                                    <span className="text-slate-400 font-semibold">Shiprocket Order ID:</span>
                                                    <span className="font-mono font-bold text-slate-700">{order.shiprocket_order_id}</span>
                                                </p>
                                                <p className="flex justify-between">
                                                    <span className="text-slate-400 font-semibold">Shipment ID:</span>
                                                    <span className="font-mono font-bold text-slate-700">{order.shiprocket_shipment_id}</span>
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleAssignShiprocketAwb}
                                                disabled={isShiprocketSubmitting}
                                                className="w-full flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white hover:bg-primary/95 transition-all cursor-pointer shadow-md shadow-primary/10 disabled:opacity-50"
                                            >
                                                <Navigation className="h-3.5 w-3.5" />
                                                <span>{isShiprocketSubmitting ? 'Assigning AWB...' : 'Generate AWB / Assign Courier'}</span>
                                            </button>
                                        </div>
                                    ) : (
                                        /* Case 3: AWB Assigned & Shipped */
                                        <div className="space-y-4">
                                            <div className="bg-emerald-50/40 p-3 rounded-lg border border-emerald-100 text-[10px] space-y-1.5">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-slate-450 font-semibold">Courier Partner:</span>
                                                    <span className="font-bold text-slate-800 capitalize">{order.courier_name || 'Shiprocket Partner'}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-slate-455 font-semibold">AWB Tracking Code:</span>
                                                    <span className="font-mono font-extrabold text-primary">{order.awb_code}</span>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <a
                                                    href={route('admin.orders.shiprocketLabel', order.id)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="w-full flex h-8.5 items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/50 text-indigo-700 hover:bg-indigo-50 hover:border-indigo-300 text-xs font-bold transition-all cursor-pointer"
                                                >
                                                    <Download className="h-3.5 w-3.5" />
                                                    <span>Download Shipping Label</span>
                                                </a>

                                                <button
                                                    type="button"
                                                    onClick={fetchTrackingData}
                                                    disabled={isLoadingTracking}
                                                    className="w-full flex h-8.5 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                                                >
                                                    <Navigation className="h-3.5 w-3.5 text-slate-500" />
                                                    <span>{isLoadingTracking ? 'Fetching details...' : 'Track Shipment'}</span>
                                                </button>
                                            </div>

                                            {/* Tracking Details display */}
                                            {trackingError && (
                                                <p className="text-[9px] text-rose-650 bg-rose-50 p-2 rounded border border-rose-100">{trackingError}</p>
                                            )}

                                            {trackingInfo && (
                                                <div className="border-t border-slate-100 pt-3.5 space-y-3">
                                                    <h5 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider">Tracking Timeline</h5>

                                                    {trackingInfo.shipment_track_activities && trackingInfo.shipment_track_activities.length > 0 ? (
                                                        <div className="relative pl-4 space-y-3 border-l-1.5 border-slate-200/80 text-[10px]">
                                                            {trackingInfo.shipment_track_activities.map((act, i) => (
                                                                <div key={i} className="relative">
                                                                    <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-indigo-600 ring-4 ring-white" />
                                                                    <div className="space-y-0.5">
                                                                        <p className="font-extrabold text-slate-800 leading-none capitalize">{act.status}</p>
                                                                        <p className="text-[9px] text-slate-550">{act.activity}</p>
                                                                        <div className="flex gap-1.5 text-[8px] text-slate-400 font-medium">
                                                                            <span>{act.location}</span>
                                                                            <span>&bull;</span>
                                                                            <span>{act.date}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p className="text-[9px] text-slate-400 italic">No tracking updates available yet.</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {isEditingRider && (
                                    <button
                                        type="button"
                                        onClick={() => setIsEditingRider(false)}
                                        className="w-full flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-650 hover:bg-slate-50 transition-all cursor-pointer shadow-sm mt-3"
                                    >
                                        <ArrowLeft className="h-3.5 w-3.5 text-slate-500" />
                                        <span>Cancel Reassignment</span>
                                    </button>
                                )}
                            </div>
                        ) : (
                            /* Assignment Selection Mode */
                            <div className="space-y-4">
                                {/* Tab Switcher */}
                                {!order.rider && (
                                    <div className="flex bg-slate-100 p-1 rounded-lg gap-1">
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('rider')}
                                            className={`flex-1 py-1.5 text-center text-xs font-bold rounded-md transition-all cursor-pointer ${activeTab === 'rider'
                                                ? 'bg-white text-slate-800 shadow-sm font-extrabold'
                                                : 'text-slate-500 hover:text-slate-800 hover:bg-white/40'
                                                }`}
                                        >
                                            Local Rider
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('shiprocket')}
                                            className={`flex-1 py-1.5 text-center text-xs font-bold rounded-md transition-all cursor-pointer ${activeTab === 'shiprocket'
                                                ? 'bg-white text-slate-800 shadow-sm font-extrabold'
                                                : 'text-slate-500 hover:text-slate-800 hover:bg-white/40'
                                                }`}
                                        >
                                            Shiprocket Courier
                                        </button>
                                    </div>
                                )}

                                {activeTab === 'rider' ? (
                                    /* Tab 1: Rider Selector Form */
                                    <form onSubmit={handleAssignRider} className="space-y-4">
                                        {/* Pincode Matching Summary */}
                                        {(customerPincode || sellerPincodes.length > 0) && (
                                            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
                                                <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                                                    <Pin className="h-3 w-3 text-primary" />
                                                    Pincode Matching Reference
                                                </p>
                                                <div className="space-y-1">
                                                    {customerPincode && (
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-[10px] text-slate-500 font-medium">📦 Customer Delivery</span>
                                                            <span className="font-mono font-black text-[10px] text-slate-800 bg-white border border-slate-200 px-1.5 py-0.5 rounded">{customerPincode}</span>
                                                        </div>
                                                    )}
                                                    {sellerPincodes.map((pin, i) => (
                                                        <div key={i} className="flex items-center justify-between">
                                                            <span className="text-[10px] text-slate-500 font-medium">🏪 Seller {sellerPincodes.length > 1 ? i + 1 : ''}</span>
                                                            <span className={`font-mono font-black text-[10px] px-1.5 py-0.5 rounded border ${pin === customerPincode
                                                                ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                                                : 'text-amber-700 bg-amber-50 border-amber-200'
                                                                }`}>{pin}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="space-y-1.5">
                                            <label htmlFor="rider-select" className="block text-[10px] font-bold text-slate-455 capitalize tracking-wider">
                                                Select Approved Rider
                                            </label>

                                            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                                                {/* None option */}
                                                <label className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer transition-all ${selectedRiderId === ''
                                                    ? 'border-slate-300 bg-slate-50'
                                                    : 'border-slate-150 bg-white hover:bg-slate-50/60'
                                                    }`}>
                                                    <input
                                                        type="radio"
                                                        name="rider_select"
                                                        value=""
                                                        checked={selectedRiderId === ''}
                                                        onChange={() => setSelectedRiderId('')}
                                                        className="accent-primary"
                                                    />
                                                    <span className="text-[11px] font-semibold text-slate-500">— Unassigned / None —</span>
                                                </label>

                                                {riders.map((r) => {
                                                    const isSelected = String(selectedRiderId) === String(r.id);
                                                    const isMatch = r.pincode_match;
                                                    const warnings = r.pincode_warnings || [];
                                                    return (
                                                        <label
                                                            key={r.id}
                                                            className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${isSelected
                                                                ? isMatch
                                                                    ? 'border-emerald-300 bg-emerald-50/60'
                                                                    : 'border-amber-300 bg-amber-50/60'
                                                                : 'border-slate-150 bg-white hover:bg-slate-50/60'
                                                                }`}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name="rider_select"
                                                                value={r.id}
                                                                checked={isSelected}
                                                                onChange={() => setSelectedRiderId(String(r.id))}
                                                                className="accent-primary mt-0.5"
                                                            />
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center justify-between gap-1">
                                                                    <p className="text-[11px] font-bold text-slate-800 truncate">
                                                                        {r.user?.name}
                                                                    </p>
                                                                    {isMatch ? (
                                                                        <span className="shrink-0 inline-flex items-center gap-0.5 text-[8px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                                                                            <CheckCircle2 className="h-2.5 w-2.5" /> Match
                                                                        </span>
                                                                    ) : (
                                                                        <span className="shrink-0 inline-flex items-center gap-0.5 text-[8px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full">
                                                                            <AlertTriangle className="h-2.5 w-2.5" /> Mismatch
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="text-[9px] text-slate-450 mt-0.5">
                                                                    {r.vehicle_type?.toUpperCase()} &bull; Pincode: <span className="font-mono font-bold text-slate-600">{r.pincode || 'N/A'}</span>
                                                                </p>
                                                                {!isMatch && warnings.length > 0 && (
                                                                    <p className="text-[9px] text-amber-600 font-medium mt-0.5 leading-snug">
                                                                        ⚠ {warnings[0]}{warnings.length > 1 ? ` (+${warnings.length - 1} more)` : ''}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Warning banner if selected rider has pincode mismatch */}
                                        {selectedRiderHasWarning && (
                                            <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                                                <AlertTriangle className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0" />
                                                <div className="text-[10px] text-amber-700 leading-snug">
                                                    <p className="font-bold mb-0.5">Pincode Mismatch Warning</p>
                                                    <ul className="list-disc list-inside space-y-0.5">
                                                        {(selectedRider.pincode_warnings || []).map((w, i) => (
                                                            <li key={i}>{w}</li>
                                                        ))}
                                                    </ul>
                                                    <p className="mt-1 text-amber-600 font-medium">You can still assign this rider as an admin override.</p>
                                                </div>
                                            </div>
                                        )}

                                        {riders.length === 0 && (
                                            <p className="text-[10px] text-amber-600 bg-amber-50/55 border border-amber-100 p-2.5 rounded-lg leading-normal">
                                                No approved riders are currently online. Riders must be approved and set themselves as Online to appear here.
                                            </p>
                                        )}

                                        <div className="flex gap-2">
                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="flex-1 flex h-9 items-center justify-center gap-1 rounded-lg bg-primary text-xs font-bold text-white hover:bg-primary/95 transition-all cursor-pointer disabled:opacity-50"
                                            >
                                                {isSubmitting ? 'Saving...' : 'Save Assignment'}
                                            </button>
                                            {order.rider && (
                                                <button
                                                    type="button"
                                                    onClick={() => setIsEditingRider(false)}
                                                    className="flex h-9 px-3 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </form>
                                ) : (
                                    /* Tab 2: Shiprocket Panel */
                                    <div className="space-y-4">
                                        {!isEligibleForRiderDelivery && (
                                            <div className="flex items-start gap-2 bg-indigo-50 border border-indigo-100 rounded-lg p-2.5">
                                                <Info className="h-3.5 w-3.5 text-indigo-500 mt-0.5 shrink-0" />
                                                <p className="text-[10px] text-indigo-700 leading-snug">
                                                    <strong>Recommended:</strong> Seller and customer pincodes mismatch. Shiprocket is the best method for this order.
                                                </p>
                                            </div>
                                        )}

                                        {/* Pincode Matching Summary */}
                                        {(customerPincode || sellerPincodes.length > 0) && (
                                            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
                                                <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                                                    <Pin className="h-3 w-3 text-slate-400" />
                                                    Pincode Matching Reference
                                                </p>
                                                <div className="space-y-1.5">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[10px] text-slate-500 font-medium">📦 Customer Delivery</span>
                                                        <span className="font-mono font-black text-[10px] text-slate-800 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded">
                                                            {customerPincode || 'N/A'}
                                                        </span>
                                                    </div>
                                                    {sellerPincodes.map((pin, i) => (
                                                        <div key={i} className="flex items-center justify-between">
                                                            <span className="text-[10px] text-slate-500 font-medium">🏪 Seller {sellerPincodes.length > 1 ? i + 1 : ''}</span>
                                                            <span className={`font-mono font-black text-[10px] px-1.5 py-0.5 rounded border ${pin === customerPincode
                                                                ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                                                : 'text-amber-700 bg-amber-50 border-amber-200'
                                                                }`}>
                                                                {pin}
                                                                {pin !== customerPincode && <span className="ml-1 text-[8px]">✗</span>}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="border border-indigo-150 rounded-xl bg-gradient-to-b from-indigo-50/20 to-white p-4 space-y-4">
                                            <div className="flex items-center gap-2 border-b border-indigo-50 pb-2.5">
                                                <Truck className="h-4.5 w-4.5 text-indigo-600" />
                                                <div>
                                                    <h4 className="text-xs font-bold text-slate-800 leading-none">Shiprocket Shipping</h4>
                                                    <span className="text-[8px] text-slate-400 font-semibold tracking-wider uppercase">Inter-city Logistics</span>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <p className="text-[10px] text-slate-500 leading-relaxed">
                                                    Assign this order to Shiprocket for delivery via reliable external courier partners.
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={handleSendToShiprocket}
                                                    disabled={isShiprocketSubmitting}
                                                    className="w-full flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition-all cursor-pointer shadow-md shadow-indigo-600/10 disabled:opacity-50"
                                                >
                                                    <Truck className="h-3.5 w-3.5" />
                                                    <span>{isShiprocketSubmitting ? 'Processing...' : 'Send to Shiprocket'}</span>
                                                </button>
                                            </div>
                                        </div>

                                        {order.rider && (
                                            <button
                                                type="button"
                                                onClick={() => setIsEditingRider(false)}
                                                className="w-full flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer shadow-sm"
                                            >
                                                <ArrowLeft className="h-3.5 w-3.5 text-slate-500" />
                                                <span>Cancel Reassignment</span>
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Rider Assignment History */}
                    {(() => {
                        const historyEvents = (order.assignments || []).filter(
                            a => a.action === 'rejected' || a.action === 'cancelled'
                        );
                        if (!historyEvents.length) return null;
                        return (
                            <div className="border border-rose-200/60 rounded-lg bg-white p-5 space-y-3">
                                <h3 className="text-xs font-bold capitalize text-rose-400 tracking-wider flex items-center gap-1.5 border-b border-rose-100 pb-2">
                                    <XCircle className="h-4 w-4 text-rose-400" />
                                    Rider Change History ({historyEvents.length})
                                </h3>

                                <div className="space-y-2">
                                    {historyEvents.map((event) => {
                                        const riderName = event.rider?.user?.name || 'Unknown Rider';
                                        const initials = riderName.substring(0, 2).toUpperCase();
                                        const isCancelled = event.action === 'cancelled';
                                        return (
                                            <div key={event.id} className={`flex items-center justify-between p-2.5 border rounded-lg ${isCancelled
                                                ? 'bg-amber-50/40 border-amber-100/50'
                                                : 'bg-rose-50/40 border-rose-100/50'
                                                }`}>
                                                <div className="flex items-center gap-2.5">
                                                    <div className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-[10px] shrink-0 ${isCancelled
                                                        ? 'bg-amber-100 text-amber-600'
                                                        : 'bg-rose-100 text-rose-600'
                                                        }`}>
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <p className="text-[11px] font-bold text-slate-700 capitalize">
                                                            {riderName}
                                                        </p>
                                                        <p className="text-[9px] text-slate-400 font-medium">
                                                            Rider ID: #{event.rider_id}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[8px] font-bold capitalize border ${isCancelled
                                                        ? 'bg-amber-50 text-amber-600 border-amber-100'
                                                        : 'bg-rose-50 text-rose-600 border-rose-100'
                                                        }`}>
                                                        {isCancelled ? 'Admin Unassigned' : 'Declined'}
                                                    </span>
                                                    <p className="text-[9px] text-slate-400 mt-0.5 font-medium">
                                                        {new Date(event.created_at).toLocaleString('en-IN', {
                                                            day: '2-digit', month: 'short',
                                                            hour: '2-digit', minute: '2-digit'
                                                        })}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })()}

                    {/* Order Status History Timeline */}
                    <div className="border border-slate-200 rounded-lg bg-white p-5 space-y-4">
                        <h3 className="text-xs font-bold capitalize text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                            <Clock className="h-4 w-4 text-primary animate-pulse" />
                            Order Status History Logs
                        </h3>

                        {(() => {
                            const statusLogs = order.status_logs || order.statusLogs || [];
                            if (!statusLogs.length) {
                                return <p className="text-[10px] text-slate-400 italic">No status log updates available.</p>;
                            }
                            return (
                                <div className="relative pl-4 space-y-4 border-l border-slate-200/80 text-[10px] my-2">
                                    {statusLogs.map((log) => {
                                        const performerName = log.performer?.name || 'System';
                                        const performerRole = log.performer?.role || 'system';
                                        const formattedTime = new Date(log.created_at).toLocaleString('en-IN', {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        });

                                        // Determine circle status color
                                        let statusDotColor = 'bg-blue-500';
                                        if (log.status === 'delivered') statusDotColor = 'bg-emerald-500';
                                        else if (log.status === 'cancelled') statusDotColor = 'bg-rose-500';
                                        else if (log.status === 'pending') statusDotColor = 'bg-amber-500';
                                        else if (log.status === 'confirmed') statusDotColor = 'bg-indigo-500';

                                        return (
                                            <div key={log.id} className="relative">
                                                {/* Status indicator dot */}
                                                <span className={`absolute -left-[20.5px] top-1.5 h-2 w-2 rounded-full ${statusDotColor} ring-4 ring-white`} />
                                                <div className="space-y-0.5">
                                                    <div className="flex items-center justify-between gap-1.5">
                                                        <span className="font-extrabold text-slate-800 capitalize">{log.status}</span>
                                                        <span className="text-[8px] font-bold text-slate-405 shrink-0">
                                                            {formattedTime}
                                                        </span>
                                                    </div>
                                                    <p className="text-slate-500 text-[9px] leading-relaxed">
                                                        {log.notes || 'No description tagline.'}
                                                    </p>
                                                    <p className="text-[8px] text-slate-400 font-semibold flex items-center flex-wrap gap-1">
                                                        <span>Action by:</span>
                                                        <span className="text-slate-500 capitalize">{performerName}</span>
                                                        <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[7px] font-black bg-slate-100 text-slate-550 border border-slate-200 uppercase tracking-wider">
                                                            {performerRole}
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            );
                        })()}
                    </div>

                    <div className="border border-slate-200 rounded-lg bg-white p-5">
                        <OrderBillingSummary
                            order={order}
                            mrpTotal={mrpTotal}
                            totalItems={totalItems}
                            title="Billing Breakdown summary"
                            icon={<Info className="h-4 w-4 text-primary animate-pulse" />}
                            titleClassName="text-xs font-bold capitalize text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2"
                            textClassName="text-xs space-y-3 leading-relaxed"
                            labelClassName="text-slate-450 font-medium"
                            priceValueClassName="text-slate-855 font-bold"
                            subtotalValueClassName="text-slate-855 font-bold"
                            grandTotalLabelClassName="text-sm font-extrabold text-slate-900"
                            grandTotalValueClassName="text-lg font-black text-primary tracking-tight"
                        >
                            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-[10px]">
                                <p className="font-extrabold text-slate-455 capitalize tracking-wider text-[9px] mb-1">
                                    Commission Split ({items.length > 0 ? parseFloat(items[0].admin_commission_percent) : 30}% / {items.length > 0 ? 100 - parseFloat(items[0].admin_commission_percent) : 70}%)
                                </p>
                                <div className="flex justify-between text-slate-600">
                                    <span className="font-medium">Admin Earnings ({items.length > 0 ? parseFloat(items[0].admin_commission_percent) : 30}% Commission):</span>
                                    <span className="font-bold text-slate-800">{formatCurrency(adminCommissionTotal)}</span>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                    <span className="font-medium">Seller Net Payouts ({items.length > 0 ? 100 - parseFloat(items[0].admin_commission_percent) : 70}%):</span>
                                    <span className="font-bold text-slate-800">{formatCurrency(sellerPayoutsTotal)}</span>
                                </div>
                            </div>
                        </OrderBillingSummary>
                    </div>
                </div>

            </div>

        </div>
    );
}

Show.layout = (page) => <AdminLayout children={page} />;

