import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import RiderLayout from '@/layouts/RiderLayout';
import { 
    Package, Wallet, Clock, MapPin, Search, Calendar, 
    CheckCircle2, ArrowLeft, Bike, AlertCircle, Eye, X
} from 'lucide-react';

function History({ rider, orders = [] }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // all, delivered, active, cancelled

    // Filter logic
    const filteredOrders = orders.filter(order => {
        const matchesSearch = 
            order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (order.shipping_address?.receiver_name || '').toLowerCase().includes(searchTerm.toLowerCase());

        const isDelivered = order.rider_status === 'delivered';
        const isCancelled = order.rider_status === 'cancelled';
        const isActive = ['accepted', 'picking_up', 'on_the_way'].includes(order.rider_status);

        let matchesStatus = true;
        if (statusFilter === 'delivered') matchesStatus = isDelivered;
        else if (statusFilter === 'active') matchesStatus = isActive;
        else if (statusFilter === 'cancelled') matchesStatus = isCancelled;

        return matchesSearch && matchesStatus;
    });

    // Calculate Summary Stats
    const totalDeliveries = orders.filter(o => o.rider_status === 'delivered').length;
    const activeRuns = orders.filter(o => ['accepted', 'picking_up', 'on_the_way'].includes(o.rider_status)).length;
    const totalEarnings = totalDeliveries * 50;

    const stats = [
        { title: 'Completed Runs', value: totalDeliveries.toString(), icon: CheckCircle2, color: 'from-emerald-500 to-emerald-600' },
        { title: 'Total Earnings', value: `₹${totalEarnings}`, icon: Wallet, color: 'from-indigo-500 to-indigo-600' },
        { title: 'Active Tasks', value: activeRuns.toString(), icon: Bike, color: 'from-blue-500 to-blue-600' },
    ];

    return (
        <>
            <Head title="Ride History" />

            {/* Back Button and Title */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1.5">
                        <Link 
                            href={route('rider.dashboard')}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-700 bg-white border border-slate-200/80 px-2.5 py-1 rounded-md shadow-2xs hover:shadow-xs transition-all"
                        >
                            <ArrowLeft className="h-3 w-3" />
                            <span>Dashboard</span>
                        </Link>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                        My Ride History
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Browse and review all your past runs, active deliveries, and cash collection summary.
                    </p>
                </div>
            </div>

            {/* Summary Statistics */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
                {stats.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.title}
                            className="relative overflow-hidden rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <p className="text-[9px] sm:text-[10px] font-black capitalize tracking-wider text-slate-400 mb-1">
                                        {card.title}
                                    </p>
                                    <p className="text-base sm:text-xl font-extrabold text-slate-900">
                                        {card.value}
                                    </p>
                                </div>
                                <div className={`rounded-lg bg-gradient-to-tr ${card.color} p-2 text-white shadow-md shrink-0`}>
                                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Main History Table/Cards Container */}
            <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
                
                {/* Search & Filter Header */}
                <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-3 items-center justify-between">
                    {/* Search Field */}
                    <div className="relative w-full md:max-w-xs">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                            <Search className="h-3.5 w-3.5" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by Order ID or customer..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-8 pl-9 text-xs text-slate-700 transition-all duration-200 focus:border-indigo-500 focus:outline-none"
                        />
                    </div>

                    {/* Filter Pills */}
                    <div className="flex items-center gap-1.5 self-start md:self-auto overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
                        {[
                            { id: 'all', name: 'All Runs' },
                            { id: 'delivered', name: 'Delivered' },
                            { id: 'active', name: 'Active Tasks' },
                            { id: 'cancelled', name: 'Declined' }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setStatusFilter(tab.id)}
                                className={`shrink-0 rounded-full px-3.5 py-1 text-[11px] font-black transition-all cursor-pointer ${
                                    statusFilter === tab.id
                                        ? 'bg-slate-900 text-white shadow-sm'
                                        : 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-600'
                                }`}
                            >
                                {tab.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Listing */}
                {filteredOrders.length > 0 ? (
                    <div className="divide-y divide-slate-150">
                        {filteredOrders.map((order) => {
                            const address = order.shipping_address || {};
                            const isDelivered = order.rider_status === 'delivered';
                            const isCancelled = order.rider_status === 'cancelled';
                            const isActiveRun = ['accepted', 'picking_up', 'on_the_way'].includes(order.rider_status);
                            
                            return (
                                <div key={order.id} className="hover:bg-slate-50/20 transition-all duration-150">
                                    {/* Primary Row Content */}
                                    <div 
                                        onClick={() => router.get(route('rider.orders.show', order.id))}
                                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
                                    >
                                        <div className="flex items-start sm:items-center gap-3">
                                            {/* Status Icon Indicator */}
                                            <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                                                isDelivered ? 'bg-emerald-50 text-emerald-600' :
                                                isCancelled ? 'bg-red-50 text-red-600' :
                                                'bg-blue-50 text-blue-600'
                                            }`}>
                                                {isDelivered ? <CheckCircle2 className="h-4.5 w-4.5" /> : 
                                                 isCancelled ? <X className="h-4.5 w-4.5" /> : 
                                                 <Bike className="h-4.5 w-4.5" />}
                                            </div>
                                            <div className="min-w-0">
                                                <span className="font-mono text-xs font-black text-slate-800 uppercase tracking-tight">
                                                    #{order.order_number}
                                                </span>
                                                <p className="text-[11px] font-bold text-slate-500 mt-0.5 capitalize">
                                                    To: {address.receiver_name || address.name}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between sm:justify-end gap-5">
                                            <div className="sm:text-right">
                                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-black capitalize tracking-wider ${
                                                    isDelivered ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                                    isCancelled ? 'bg-red-50 text-red-700 border border-red-100' :
                                                    'bg-blue-50 text-blue-700 border border-blue-100'
                                                }`}>
                                                    {order.rider_status || 'Pending'}
                                                </span>
                                                {order.delivered_at && (
                                                    <p className="text-[9px] text-slate-400 font-semibold mt-1 flex items-center gap-1 sm:justify-end">
                                                        <Calendar className="h-2.5 w-2.5" />
                                                        {new Date(order.delivered_at).toLocaleDateString('en-IN', {
                                                            day: 'numeric', month: 'short', year: 'numeric'
                                                        })}
                                                    </p>
                                                )}
                                            </div>

                                            {/* incentive and Eye button details */}
                                            <div className="flex items-center gap-3">
                                                <div className="text-right">
                                                    <p className="text-xs font-black text-slate-900">₹{order.total}</p>
                                                    <p className="text-[9px] font-extrabold text-emerald-600 mt-0.5">+₹50 Payout</p>
                                                </div>
                                                <Link 
                                                    href={route('rider.orders.show', order.id)}
                                                    className="h-7 w-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs shrink-0"
                                                    title="View Ride Details"
                                                    onClick={(e) => e.stopPropagation()} // Stop row click propagation
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Package className="h-10 w-10 text-slate-300 mb-2.5" />
                        <p className="text-xs font-black text-slate-500">No matching rides found</p>
                        <p className="text-[10px] text-slate-400 mt-1 max-w-xs px-4">
                            Try adjusting your status filter or typing another search keyword.
                        </p>
                    </div>
                )}
            </div>
        </>
    );
}

History.layout = page => <RiderLayout>{page}</RiderLayout>;

export default History;
