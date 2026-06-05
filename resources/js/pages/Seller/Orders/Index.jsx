import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import PageHeader from '@/components/PageHeader';
import Searchbar from '@/components/Searchbar';
import { ShoppingBag } from 'lucide-react';
import { formatCurrency } from '@/utils/helpers';

export default function Index({ orders = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(route('seller.orders.index'), {
                search: search || undefined,
            }, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 400);
        return () => clearTimeout(timeout);
    }, [search]);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    // Calculate basic totals
    const totalOrders = orders.length;
    const totalEarnings = orders.reduce((sum, order) => sum + parseFloat(order.total_earning || 0), 0);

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

    const handleRowClick = (orderItemId) => {
        if (window.innerWidth < 768) {
            router.visit(route('seller.orders.show', { id: orderItemId }));
        }
    };

    return (
        <div className="space-y-4 text-slate-700 animate-fade-in">
            <Head title="Orders Received" />

            <PageHeader
                title="Orders Received"
                subtitle="List of all purchase orders for your listed books."
                icon={ShoppingBag}
                iconBg="bg-primary/10"
                iconColor="text-primary"
                actions={
                    orders.length > 0 && (
                        <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                            <div>Orders: <span className="text-slate-950 font-bold">{totalOrders}</span></div>
                            <div className="h-3 w-px bg-slate-200" />
                            <div>Total Earnings: <span className="text-primary font-bold">{formatCurrency(totalEarnings)}</span></div>
                        </div>
                    )
                }
            />

            {/* Search Bar */}
            {(orders.length > 0 || search) && (
                <div className="flex flex-col sm:flex-row gap-3">
                    <Searchbar
                        placeholder="Search by order number or book title/author..."
                        value={search}
                        onChange={setSearch}
                        onClear={() => setSearch('')}
                        focusClass="focus:border-primary focus:ring-primary"
                        className="relative flex-1 max-w-md"
                    />
                </div>
            )}

            {/* Simple Orders Table */}
            {orders.length > 0 ? (
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto md:overflow-visible">
                        <table className="w-full text-left text-xs border-collapse block md:table">
                            <thead className="hidden md:table-header-group">
                                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                    <th className="px-4 py-2.5">Order Number</th>
                                    <th className="px-4 py-2.5">Total Qty</th>
                                    <th className="px-4 py-2.5">Total Earning</th>
                                    <th className="px-4 py-2.5 text-center">Status</th>
                                    <th className="px-4 py-2.5 text-center">Payout</th>
                                    <th className="px-4 py-2.5 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-slate-700 block md:table-row-group">
                                {orders.map((order) => {
                                    return (
                                        <tr 
                                            key={order.id} 
                                            onClick={() => handleRowClick(order.items[0]?.id)}
                                            className="hover:bg-slate-50/50 transition-colors flex flex-col md:table-row p-4 md:p-0 border-b border-slate-100 md:border-b-0 space-y-3 md:space-y-0 cursor-pointer md:cursor-default"
                                        >
                                            {/* Order Ref & Date */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-3 align-top font-medium">
                                                <div className="flex items-center justify-between gap-2 md:block">
                                                    <p className="font-mono font-bold text-slate-800 uppercase tracking-tight">{order.order_number}</p>
                                                    <div className="md:hidden">
                                                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold capitalize ${getStatusClass(order.status)}`}>
                                                            {order.status}
                                                        </span>
                                                    </div>
                                                </div>
                                                <p className="text-[10px] text-slate-400 mt-1 font-semibold">{formatDate(order.created_at)}</p>
                                            </td>

                                            {/* Total Qty / Items on Mobile */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-3 align-top">
                                                <div className="flex items-center justify-between gap-2 md:block md:pt-4">
                                                    {/* Left side: Badges on mobile */}
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {/* Items badge on mobile only */}
                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-[10px] font-bold text-slate-600 md:hidden">
                                                            <span className="text-[9px] font-medium text-slate-400 uppercase">Items:</span> {order.total_quantity}
                                                        </span>
                                                        
                                                        {/* Payout status summary badge on mobile only */}
                                                        <div className="md:hidden">
                                                            {(() => {
                                                                const statuses = order.items.map(i => i.payout_status);
                                                                if (statuses.every(s => s === 'paid')) {
                                                                    return <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">Paid</span>;
                                                                } else if (statuses.some(s => s === 'requested')) {
                                                                    return <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-100">Requested</span>;
                                                                } else {
                                                                    return <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 text-slate-500 border border-slate-200">Pending</span>;
                                                                }
                                                            })()}
                                                        </div>
                                                    </div>

                                                    {/* Right side: Earning on Mobile */}
                                                    <div className="md:hidden flex items-baseline gap-1.5">
                                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Earning:</span>
                                                        <span className="font-extrabold text-slate-900 text-xs">
                                                            {formatCurrency(order.total_earning)}
                                                        </span>
                                                    </div>
                                                </div>
                                                
                                                {/* Desktop only display */}
                                                <span className="hidden md:block font-bold text-slate-800 text-[11px] text-center">
                                                    {order.total_quantity}
                                                </span>
                                            </td>

                                            {/* Total Earning - Desktop Only */}
                                            <td className="hidden md:table-cell px-4 py-3 align-top md:pt-4">
                                                <p className="font-bold text-slate-900 text-[11px]">
                                                    {formatCurrency(order.total_earning)}
                                                </p>
                                            </td>

                                            {/* Order Status - Desktop Only */}
                                            <td className="hidden md:table-cell px-4 py-3 align-top text-center pt-3.5">
                                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold capitalize ${getStatusClass(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </td>

                                            {/* Payout Status Summary - Desktop Only */}
                                            <td className="hidden md:table-cell px-4 py-3 align-top text-center pt-3.5">
                                                {(() => {
                                                    const statuses = order.items.map(i => i.payout_status);
                                                    if (statuses.every(s => s === 'paid')) {
                                                        return <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">Paid</span>;
                                                    } else if (statuses.some(s => s === 'requested')) {
                                                        return <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-100">Requested</span>;
                                                    } else {
                                                        return <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 text-slate-500 border border-slate-200">Pending</span>;
                                                    }
                                                })()}
                                            </td>

                                            {/* Unified Details Button - Desktop Only */}
                                            <td className="hidden md:table-cell px-4 py-3 align-top text-center pt-3">
                                                <Link
                                                    href={route('seller.orders.show', { id: order.items[0]?.id })}
                                                    className="inline-flex h-7 px-3.5 items-center justify-center rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 text-[10px] font-extrabold text-slate-650 hover:text-slate-900 transition-all cursor-pointer active:scale-95 text-center"
                                                >
                                                    Details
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
                <div className="border border-dashed border-slate-200 rounded-lg p-12 text-center bg-white space-y-3">
                    <p className="text-sm font-bold text-slate-700">
                        {search ? 'No orders match your search query' : 'No orders received yet'}
                    </p>
                    <p className="text-xs text-slate-400">
                        {search
                            ? 'Try searching with a different order number or book title/author.'
                            : 'When customers buy your books, orders will show up here.'}
                    </p>
                    {search && (
                        <button
                            onClick={() => setSearch('')}
                            className="inline-flex h-8 px-4 items-center justify-center rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-600 transition-all cursor-pointer active:scale-95 mt-2"
                        >
                            Clear Search
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

Index.layout = (page) => <SellerLayout children={page} noCard={true} />;
