import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import Searchbar from '@/components/Searchbar';
import PageHeader from '@/components/PageHeader';
import ViewButton from '@/components/ViewButton';
import { formatCurrency } from '../../../utils/helpers';
import { 
    ShoppingBag, Calendar, Bike
} from 'lucide-react';

export default function Index({ orders = {}, filters }) {
    const [searchTerm, setSearchTerm] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || 'all');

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


    const orderList = orders?.data || [];

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('admin.orders'), { search: searchTerm, status: statusFilter }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleClearSearch = () => {
        setSearchTerm('');
        router.get(route('admin.orders'), { search: '', status: statusFilter }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleStatusFilterChange = (status) => {
        setStatusFilter(status);
        router.get(route('admin.orders'), { search: searchTerm, status: status }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const getAvatarInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    return (
        <div className="space-y-4 text-slate-700">
            <Head title="Orders & Sales - Admin Portal" />

            <PageHeader
                title="Orders & Sales Manager"
                subtitle="Monitor platform purchases, invoice breakdowns, and multi-seller fulfillment pipelines."
                icon={ShoppingBag}
                iconColor="text-indigo-650"
                border={true}
            />

            {/* SEARCH & FILTERS BAR */}
            <div className="flex flex-col xl:flex-row gap-3 items-center justify-between bg-white border border-slate-200/80 rounded-lg p-3">
                <Searchbar
                    placeholder="Search by Order ID or Customer..."
                    value={searchTerm}
                    onChange={setSearchTerm}
                    onSubmit={handleSearch}
                    onClear={handleClearSearch}
                    className="relative w-full xl:max-w-xs"
                />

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
                            onClick={() => handleStatusFilterChange(tab.value)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                                statusFilter === tab.value
                                    ? 'bg-indigo-600 text-white font-semibold'
                                    : 'bg-slate-50/50 hover:bg-slate-100 text-slate-550 border border-slate-200/30'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* MINIMALIST FLAT TABLE */}
            {orderList.length > 0 ? (
                <div className="bg-white border border-slate-150 rounded-lg overflow-hidden shadow-none">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-150 text-slate-500 font-bold capitalize tracking-wider text-[9px]">
                                    <th className="px-4 py-2.5">Order ID / Date</th>
                                    <th className="px-4 py-2.5">Customer</th>
                                    <th className="px-4 py-2.5">Delivery Partner</th>
                                    <th className="px-4 py-2.5 text-center">Items</th>
                                    <th className="px-4 py-2.5">Grand Total</th>
                                    <th className="px-4 py-2.5">Payment Method</th>
                                    <th className="px-4 py-2.5 text-center">Status</th>
                                    <th className="px-4 py-2.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                                {orderList.map((order) => {
                                    const user = order.user || {};
                                    const payment = order.payment || {};
                                    const itemsCount = order.items?.length || 0;

                                    return (
                                        <tr key={order.id} className="hover:bg-slate-50/30 transition-colors">
                                            {/* Order Number & Date */}
                                            <td className="px-4 py-2.5">
                                                <span className="font-mono font-bold text-slate-800 tracking-tight capitalize text-xs">
                                                    #{order.order_number}
                                                </span>
                                                <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {formatDate(order.created_at)}
                                                </p>
                                            </td>

                                            {/* Customer */}
                                            <td className="px-4 py-2.5">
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
                                            <td className="px-4 py-2.5">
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
                                            <td className="px-4 py-2.5 text-center font-bold text-slate-800">
                                                {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                                            </td>

                                            {/* Total amount */}
                                            <td className="px-4 py-2.5 font-bold text-slate-900">
                                                {formatCurrency(order.total)}
                                            </td>

                                            {/* Payment details */}
                                            <td className="px-4 py-2.5">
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
                                            <td className="px-4 py-2.5 text-center">
                                                <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold capitalize ${getStatusClass(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </td>

                                            {/* Actions Button */}
                                            <td className="px-4 py-2.5 text-right">
                                                <ViewButton href={route('admin.orders.show', order.id)} />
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
                <div className="bg-white border border-slate-150 rounded-lg p-12 text-center max-w-md mx-auto">
                    <p className="text-sm font-bold text-slate-700">No matching orders found</p>
                    <p className="text-xs text-slate-400 mt-1">Try adjusting your search criteria or resetting filters.</p>
                </div>
            )}

            {/* ─── PAGINATION ─── */}
            {orders.links && orders.links.length > 3 && (
                <div className="mt-4 flex justify-center">
                    <div className="inline-flex rounded-lg border border-slate-200 bg-white overflow-hidden">
                        {orders.links.map((link, i) => {
                            const isCurrent = link.active;
                            const isPrevious = link.label.includes('Previous');
                            const isNext = link.label.includes('Next');
                            
                            let label = link.label;
                            if (isPrevious) label = '«';
                            if (isNext) label = '»';

                            return link.url ? (
                                <button
                                    key={i}
                                    onClick={() => router.get(link.url, {}, { preserveScroll: true, preserveState: true })}
                                    className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                                        isCurrent 
                                            ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' 
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                                    } ${i !== 0 ? 'border-l border-slate-200' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: label }}
                                />
                            ) : (
                                <span
                                    key={i}
                                    className={`px-3 py-1.5 text-xs font-medium text-slate-400 ${i !== 0 ? 'border-l border-slate-200' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: label }}
                                />
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

Index.layout = (page) => <AdminLayout children={page} noCard={true} />;

