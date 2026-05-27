import React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ShoppingBag, ChevronRight, Package, Calendar, Clock,
    CreditCard, ArrowLeft, AlertCircle, Eye, RefreshCw
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import { formatCurrency, getImageUrl } from '../../utils/helpers';

export default function Orders({ orders = [] }) {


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
                return 'bg-indigo-50 text-indigo-600 border border-indigo-100';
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
        <div className="min-h-screen bg-slate-50/50 py-10 sm:py-16">
            <Head title="My Orders - KitabiAdda" />

            <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                {/* PAGE HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 mb-10 gap-4">
                    <div className="space-y-1.5">
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                            <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-sm">
                                <ShoppingBag className="h-5 w-5" />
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
                                    className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden hover:shadow-md transition-all duration-200"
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
                                                <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Total Paid</p>
                                                <p className="text-sm font-extrabold text-primary">{formatCurrency(order.total)}</p>
                                            </div>
                                        </div>

                                        {/* Status Badge & Action */}
                                        <div className="flex items-center gap-3 self-end sm:self-auto">
                                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-extrabold capitalize ${getStatusColor(order.status)}`}>
                                                <Clock className="h-3 w-3" />
                                                {order.status}
                                            </span>
                                            <Link
                                                href={route('customer.orders.show', order.id)}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-all cursor-pointer"
                                                title="View Details"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Link>
                                        </div>
                                    </div>

                                    {/* Order Items Preview (Flex box list) */}
                                    <div className="p-6 divide-y divide-slate-100">
                                        {/* Items preview list */}
                                        <div className="pb-4 space-y-4">
                                            {order.items?.slice(0, 3).map((item) => {
                                                const coverImage = item.book_details?.cover_image || item.book?.images?.find(img => img.is_cover) || item.book?.images?.[0];
                                                const imageUrl = getImageUrl(coverImage);

                                                return (
                                                    <div key={item.id} className="flex gap-4 items-center">
                                                        <div className="h-14 w-11 shrink-0 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-1">
                                                            {imageUrl ? (
                                                                <img src={imageUrl} alt={item.title} className="max-h-full max-w-full object-contain" />
                                                            ) : (
                                                                <ShoppingBag className="h-5 w-5 text-slate-300" />
                                                            )}
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-xs font-bold text-slate-800 truncate">{item.title}</p>
                                                            <p className="text-[10px] text-slate-400 mt-0.5">
                                                                by <span className="font-semibold text-slate-500">{item.author}</span> · Qty: {item.quantity}
                                                            </p>
                                                        </div>
                                                        <span className="text-xs font-extrabold text-slate-700 shrink-0">
                                                            {formatCurrency(item.selling_price * item.quantity)}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                            {order.items?.length > 3 && (
                                                <div className="text-center pt-2">
                                                    <Link
                                                        href={route('customer.orders.show', order.id)}
                                                        className="text-[11px] font-bold text-primary hover:underline"
                                                    >
                                                        + {order.items.length - 3} more items in this order
                                                    </Link>
                                                </div>
                                            )}
                                        </div>

                                        {/* Footer summary */}
                                        <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500 gap-3">
                                            <p className="font-medium">
                                                Shipping to:{' '}
                                                <span className="font-bold text-slate-700 capitalize">
                                                    {address.receiver_name}
                                                </span>{' '}
                                                — {address.city}, {address.state}
                                            </p>
                                            <p className="font-medium flex items-center gap-1.5 self-start sm:self-auto">
                                                <CreditCard className="h-4 w-4 text-slate-400" />
                                                Paid via:{' '}
                                                <span className="font-bold text-slate-700 uppercase">
                                                    {payment.payment_method === 'online' ? 'Online' : 'COD'}
                                                </span>
                                                <span className={`inline-flex h-2 w-2 rounded-full ${payment.payment_status === 'success' ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    /* EMPTY STATE */
                    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white rounded-3xl border border-slate-200/70 shadow-sm space-y-6 max-w-xl mx-auto">
                        <div className="h-20 w-20 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100 shadow-inner">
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
                            className="inline-flex h-11 px-8 items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
                        >
                            <span>Browse Literature Catalog</span>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}

Orders.layout = (page) => <AppLayout children={page} />;
