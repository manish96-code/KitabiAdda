import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../../layouts/AdminLayout';
import { formatCurrency } from '../../../utils/helpers';
import { 
    ShoppingBag, Eye, Search, Calendar, X, Bike
} from 'lucide-react';

export default function Index({ orders = [] }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'delivered':
                return 'bg-emerald-50 text-emerald-700';
            case 'cancelled':
                return 'bg-rose-50 text-rose-700';
            case 'pending':
                return 'bg-amber-50 text-amber-700';
            case 'shipped':
                return 'bg-purple-50 text-purple-700';
            case 'processing':
                return 'bg-blue-50 text-blue-700';
            default:
                return 'bg-slate-50 text-slate-700';
        }
    };


    // Filters logic
    const filteredOrders = orders.filter(order => {
        const matchesSearch = 
            order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (order.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (order.user?.email || '').toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getAvatarInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    return (
        <div className="space-y-6 text-slate-700">
            <Head title="Orders & Sales - Admin Portal" />

            {/* MINIMALIST HEADER */}
            <div className="pb-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <ShoppingBag className="h-5 w-5 text-primary" />
                        Orders & Sales Manager
                    </h1>
                    <p className="text-xs text-slate-400 font-medium">
                        Monitor platform purchases, invoice breakdowns, and multi-seller fulfillment pipelines.
                    </p>
                </div>
            </div>

            {/* SEARCH & FILTERS BAR */}
            <div className="flex flex-col xl:flex-row gap-4 items-center justify-between bg-white border border-slate-100 rounded-xl p-3 shadow-none">
                {/* Search Bar */}
                <div className="relative w-full xl:max-w-xs">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Search className="h-3.5 w-3.5" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search by Order ID or Customer..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-50/70 border border-slate-150 rounded-lg py-2 pr-8 pl-9 text-xs text-slate-800 focus:border-primary focus:bg-white focus:outline-none transition-colors"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm('')}
                            className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-slate-400 hover:text-slate-650"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1 overflow-x-auto w-full xl:w-auto scrollbar-none py-1 xl:py-0">
                    {[
                        { value: 'all', label: 'All' },
                        { value: 'pending', label: 'Pending' },
                        { value: 'confirmed', label: 'Confirmed' },
                        { value: 'processing', label: 'Processing' },
                        { value: 'shipped', label: 'Shipped' },
                        { value: 'delivered', label: 'Delivered' },
                        { value: 'cancelled', label: 'Cancelled' },
                    ].map((tab) => (
                        <button
                            key={tab.value}
                            onClick={() => setStatusFilter(tab.value)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                                statusFilter === tab.value
                                    ? 'bg-slate-900 text-white font-semibold'
                                    : 'bg-slate-50/50 hover:bg-slate-100 text-slate-450 border border-slate-200/30'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* MINIMALIST FLAT TABLE */}
            {filteredOrders.length > 0 ? (
                <div className="bg-white border border-slate-150 rounded-xl overflow-hidden shadow-none">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-150 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                                    <th className="p-3.5 pl-5">Order ID / Date</th>
                                    <th className="p-3.5">Customer</th>
                                    <th className="p-3.5">Delivery Partner</th>
                                    <th className="p-3.5 text-center">Items</th>
                                    <th className="p-3.5">Grand Total</th>
                                    <th className="p-3.5">Payment Method</th>
                                    <th className="p-3.5 text-center">Status</th>
                                    <th className="p-3.5 pr-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                                {filteredOrders.map((order) => {
                                    const user = order.user || {};
                                    const payment = order.payment || {};
                                    const itemsCount = order.items?.length || 0;

                                    return (
                                        <tr key={order.id} className="hover:bg-slate-50/30 transition-colors">
                                            {/* Order Number & Date */}
                                            <td className="p-3.5 pl-5">
                                                <span className="font-mono font-bold text-slate-800 tracking-tight uppercase text-xs">
                                                    #{order.order_number}
                                                </span>
                                                <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {formatDate(order.created_at)}
                                                </p>
                                            </td>

                                            {/* Customer */}
                                            <td className="p-3.5">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="h-7 w-7 rounded bg-slate-100 flex items-center justify-center font-bold text-[9px] text-slate-500 shrink-0">
                                                        {getAvatarInitials(user.name)}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-slate-800 capitalize leading-tight">{user.name}</p>
                                                        <p className="text-[10px] text-slate-400 truncate max-w-[150px]">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Delivery Partner (Rider Assignment) */}
                                            <td className="p-3.5">
                                                {order.rider ? (
                                                    <div className="flex items-center gap-1.5 text-slate-700">
                                                        <Bike className="h-4 w-4 text-orange-500 shrink-0" />
                                                        <span className="font-semibold capitalize text-[11px] truncate max-w-[120px]" title={order.rider.user?.name}>
                                                            {order.rider.user?.name}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-[10px] text-slate-400 italic font-medium">Unassigned</span>
                                                )}
                                            </td>

                                            {/* Items count */}
                                            <td className="p-3.5 text-center font-bold text-slate-800">
                                                {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                                            </td>

                                            {/* Total amount */}
                                            <td className="p-3.5 font-bold text-slate-900">
                                                {formatCurrency(order.total)}
                                            </td>

                                            {/* Payment details */}
                                            <td className="p-3.5">
                                                <p className="font-bold text-slate-700 capitalize leading-tight">
                                                    {payment.payment_method === 'online' ? 'Online' : 'COD'}
                                                </p>
                                                <span className={`inline-block text-[9px] font-bold mt-0.5 capitalize ${
                                                    payment.payment_status === 'success' ? 'text-emerald-600' : 'text-amber-500'
                                                }`}>
                                                    ({payment.payment_status || 'pending'})
                                                </span>
                                            </td>

                                            {/* Status */}
                                            <td className="p-3.5 text-center">
                                                <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold capitalize ${getStatusClass(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </td>

                                            {/* Actions Button */}
                                            <td className="p-3.5 pr-5 text-right">
                                                <Link
                                                    href={route('admin.orders.show', order.id)}
                                                    className="inline-flex h-7 px-2.5 items-center gap-1 text-[10px] font-bold text-primary bg-primary/10 border border-primary/20 hover:bg-primary/20 rounded-lg transition-colors cursor-pointer"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    View Details
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* Simple Empty State */
                <div className="bg-white border border-slate-150 rounded-xl p-12 text-center max-w-md mx-auto">
                    <p className="text-sm font-bold text-slate-700">No matching orders found</p>
                    <p className="text-xs text-slate-400 mt-1">Try adjusting your search criteria or resetting filters.</p>
                </div>
            )}
        </div>
    );
}

Index.layout = (page) => <AdminLayout children={page} />;
