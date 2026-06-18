import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ShoppingBag, ChevronRight, Package, Calendar, Clock,
    ArrowLeft, Key, XCircle, AlertTriangle, Loader2
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import { formatCurrency, getImageUrl } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Orders({ orders = [] }) {
    const [cancelTarget, setCancelTarget] = useState(null);
    const [cancelling, setCancelling] = useState(false);

    const cancellableStatuses = ['pending', 'confirmed'];

    const handleCancelOrder = () => {
        if (!cancelTarget) return;
        setCancelling(true);
        router.post(route('customer.orders.cancel', cancelTarget.id), {}, {
            onSuccess: () => {
                setCancelTarget(null);
            },
            onFinish: () => setCancelling(false),
        });
    };


    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };



    const getStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return 'bg-amber-50 text-amber-600 border border-amber-100';
            case 'confirmed':
                return 'bg-blue-50 text-blue-600 border border-blue-100';
            case 'processing':
                return 'bg-primary/10 text-primary border border-primary/20';
            case 'shipped':
                return 'bg-purple-50 text-purple-600 border border-purple-100';
            case 'delivered':
                return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
            case 'cancelled':
                return 'bg-rose-50 text-rose-600 border border-rose-100';
            default:
                return 'bg-slate-50 text-slate-600 border border-slate-100';
        }
    };

    return (
        <>
        <div className="min-h-screen bg-slate-50/50 py-10 sm:py-16">
            <Head title="My Orders - KitabiAdda" />

            <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                {/* PAGE HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 mb-10 gap-4">
                    <div className="space-y-1.5">
                        <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                <ShoppingBag className="h-4.5 w-4.5" />
                            </div>
                            My Purchase Orders
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 font-medium">
                            Track the status of your current orders and view past transaction history.
                        </p>
                    </div>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Shop
                    </Link>
                </div>

                {/* ORDERS LIST */}
                {orders.length > 0 ? (
                    <div className="space-y-6">
                        {orders.map((order) => {
                            const payment = order.payment || {};
                            const address = order.shipping_address || {};
                            const totalItems = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

                            return (
                                <div
                                    key={order.id}
                                    className="bg-white rounded-xl border border-slate-200/80 overflow-hidden transition-all duration-200"
                                >
                                    {/* Order Meta Header */}
                                    <div className="bg-slate-50/70 px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                        <div className="flex flex-wrap items-center gap-y-2 gap-x-6">
                                            {/* Order Number */}
                                            <div className="space-y-0.5">
                                                <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Order Number</p>
                                                <p className="text-sm font-mono font-black text-slate-800 tracking-tight">{order.order_number}</p>
                                            </div>
                                            {/* Order Date */}
                                            <div className="space-y-0.5">
                                                <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Date Placed</p>
                                                <p className="text-xs font-bold text-slate-600 flex items-center gap-1">
                                                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                                    {formatDate(order.created_at)}
                                                </p>
                                            </div>
                                            {/* Total Amount */}
                                            <div className="space-y-0.5">
                                                <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                                                    {payment?.payment_method === 'online' ? 'Total Paid' : 'Total Amount'}
                                                </p>
                                                <p className="text-sm font-extrabold text-primary">{formatCurrency(order.total)}</p>
                                            </div>
                                        </div>

                                        {/* Status Badge & Cancel */}
                                        <div className="flex items-center gap-3 self-end sm:self-auto flex-wrap justify-end">
                                            {order.delivery_otp && order.status !== 'delivered' && (
                                                <button
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(order.delivery_otp);
                                                        toast.success('OTP copied to clipboard!');
                                                    }}
                                                    title="Click to copy OTP"
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-extrabold bg-orange-50 text-orange-600 border border-orange-200/80 hover:bg-orange-100 hover:text-orange-700 transition-colors uppercase tracking-wider font-mono cursor-pointer"
                                                >
                                                    <Key className="h-3 w-3" />
                                                    OTP: {order.delivery_otp}
                                                </button>
                                            )}
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-extrabold capitalize ${getStatusColor(order.status)}`}>
                                                <Clock className="h-3 w-3" />
                                                {order.status}
                                            </span>
                                            {order.status === 'cancelled' && payment?.payment_method === 'online' && (
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-extrabold capitalize ${
                                                    payment.payment_status === 'refunded'
                                                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                                        : 'bg-orange-50 text-orange-600 border border-orange-100'
                                                }`}>
                                                    {payment.payment_status === 'refunded' ? 'Refunded' : 'Refund Pending'}
                                                </span>
                                            )}
                                            {cancellableStatuses.includes(order.status) && (
                                                <button
                                                    onClick={() => setCancelTarget(order)}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-extrabold bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 hover:border-rose-300 transition-colors cursor-pointer"
                                                >
                                                    <XCircle className="h-3 w-3" />
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                     {/* Order Summary Row (Thumbnails & Action) */}
                                     <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                                         {/* Left: Thumbnail covers list */}
                                         <div className="flex flex-wrap items-center gap-3">
                                             <div className="flex -space-x-4 overflow-hidden">
                                                 {order.items?.slice(0, 4).map((item) => {
                                                     const coverImage = item.book_details?.cover_image || item.book?.images?.find(img => img.is_cover) || item.book?.images?.[0];
                                                     const imageUrl = getImageUrl(coverImage);
                                                     return (
                                                         <div key={item.id} className="inline-block h-14 w-10 rounded border-2 border-white bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                                                             {imageUrl ? (
                                                                 <img src={imageUrl} alt={item.title} className="h-full w-full object-cover" />
                                                             ) : (
                                                                 <ShoppingBag className="h-5 w-5 text-slate-300" />
                                                             )}
                                                         </div>
                                                     );
                                                 })}
                                             </div>
                                             
                                             <div className="space-y-0.5">
                                                 <p className="text-xs font-bold text-slate-800">
                                                     {totalItems} {totalItems === 1 ? 'Book' : 'Books'} Ordered
                                                 </p>
                                                 <p className="text-[10px] text-slate-400 font-semibold">
                                                     {order.items?.map(item => item.title).slice(0, 2).join(', ')}
                                                     {order.items?.length > 2 && '...'}
                                                 </p>
                                             </div>
                                         </div>

                                         {/* Right: View details button */}
                                         <Link
                                             href={route('customer.orders.show', order.id)}
                                             className="inline-flex h-9 px-5 items-center justify-center gap-1.5 rounded border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-primary hover:border-primary/20 hover:bg-primary/5 transition-all cursor-pointer w-full sm:w-auto"
                                         >
                                             <span>View Details & Track</span>
                                             <ChevronRight className="h-4 w-4" />
                                         </Link>
                                     </div>
                                 </div>
                            );
                        })}
                    </div>
                ) : (
                    /* EMPTY STATE */
                    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white rounded-xl border border-slate-200/70 space-y-6 max-w-xl mx-auto">
                        <div className="h-20 w-20 rounded bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100">
                            <Package className="h-10 w-10" />
                        </div>

                        <div className="space-y-2 max-w-sm">
                            <h3 className="text-lg font-extrabold text-slate-800 tracking-tight">No Orders Placed Yet</h3>
                            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-semibold">
                                You haven't placed any orders yet. When you buy books, your orders and their status will show up here.
                            </p>
                        </div>

                        <Link
                            href="/"
                            className="inline-flex h-11 px-8 items-center justify-center gap-2 rounded bg-primary text-xs font-bold text-white transition-colors duration-200 cursor-pointer"
                        >
                            <span>Browse Literature Catalog</span>
                        </Link>
                    </div>
                )}
            </div>
        </div>

        {/* ===== CANCEL CONFIRMATION MODAL ===== */}
        {cancelTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Backdrop */}
                <div
                    className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
                    onClick={() => !cancelling && setCancelTarget(null)}
                />
                {/* Modal */}
                <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-5">
                    <div className="flex justify-center">
                        <div className="h-14 w-14 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center">
                            <AlertTriangle className="h-7 w-7 text-rose-500" />
                        </div>
                    </div>

                    <div className="text-center space-y-2">
                        <h2 className="text-base font-extrabold text-slate-900">Cancel This Order?</h2>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed">
                            Are you sure you want to cancel order{' '}
                            <span className="font-mono font-bold text-slate-700">#{cancelTarget.order_number}</span>?
                            This action cannot be undone.
                        </p>
                    </div>

                    <div className="bg-slate-50 rounded-xl border border-slate-100 p-4 flex items-center justify-between text-xs">
                        <div>
                            <p className="text-slate-400 font-medium">Total Amount</p>
                            <p className="text-slate-900 font-extrabold text-sm">{formatCurrency(cancelTarget.total)}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-slate-400 font-medium">Items</p>
                            <p className="text-slate-900 font-bold">
                                {cancelTarget.items?.reduce((s, i) => s + i.quantity, 0) || 0} book(s)
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => setCancelTarget(null)}
                            disabled={cancelling}
                            className="flex-1 h-10 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            Keep Order
                        </button>
                        <button
                            onClick={handleCancelOrder}
                            disabled={cancelling}
                            className="flex-1 h-10 rounded-lg bg-rose-600 text-xs font-bold text-white hover:bg-rose-700 transition-colors disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer"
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
        </>
    );
}

Orders.layout = (page) => <AppLayout children={page} />;
