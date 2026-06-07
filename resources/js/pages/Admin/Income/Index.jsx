import React, { useState } from 'react';
import { router, Link, Head } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import PageHeader from '@/components/PageHeader';
import ViewButton from '@/components/ViewButton';
import { 
    Coins, 
    TrendingUp, 
    ArrowUpRight, 
    ArrowRight, 
    ShoppingBag, 
    Wallet, 
    ShieldCheck, 
    AlertTriangle, 
    XCircle, 
    Clock, 
    CheckCircle2, 
    Info, 
    Filter,
    Layers,
    DollarSign,
    RefreshCw
} from 'lucide-react';
import { formatCurrency } from '@/utils/helpers';

const IncomeIndex = ({ stats, transactions, filters }) => {
    const [statusFilter, setStatusFilter] = useState(filters?.status || 'all');
    const [paymentFilter, setPaymentFilter] = useState(filters?.payment_method || 'all');

    // --- Handle Filter Changes ---
    const handleFilterChange = (status, method) => {
        router.get(route('admin.income'), {
            status: status !== 'all' ? status : undefined,
            payment_method: method !== 'all' ? method : undefined,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const statusColors = {
        pending: 'bg-amber-50 text-amber-700 border-amber-100',
        confirmed: 'bg-blue-50 text-blue-700 border-blue-100',
        processing: 'bg-indigo-50 text-indigo-700 border-indigo-100',
        shipped: 'bg-purple-50 text-purple-700 border-purple-100',
        delivered: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        cancelled: 'bg-rose-50 text-rose-700 border-rose-100',
    };

    // Calculate commission splits for individual transaction row (30% / 70%)
    // But since subtotal is the base price and total has discount, let's calculate based on actual items if available
    const getRowCommissionSplits = (order) => {
        if (order.status === 'cancelled') {
            return { adminCommission: 0, sellerPayout: 0 };
        }
        
        // Calculate splits based on order total
        // Note: Admin Commission is 30% of selling price, Seller gets 70%
        // But since there can be delivery fees or coupon discounts, let's sum items or fallback to 30/70 of total.
        const adminCommission = order.items?.reduce((sum, item) => sum + parseFloat(item.admin_commission_amount || 0), 0) 
            || (order.total * 0.3);
        const sellerPayout = order.items?.reduce((sum, item) => sum + parseFloat(item.seller_earning || 0), 0)
            || (order.total * 0.7);

        return { adminCommission, sellerPayout };
    };

    return (
        <div className="space-y-6 animate-fade-in text-slate-700">
            <Head title="Income & Financial Analytics - KitabiAdda" />

            {/* ─── PAGE HEADER ─── */}
            <PageHeader
                title="Financial Analytics & Income"
                subtitle="Complete financial breakdown, platform sales, earnings commission, and customer refund audit."
            />

            {/* ─── FINANCIAL KPI OVERVIEW CARDS ─── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                
                {/* 1. Gross Platform Sales */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md hover:border-slate-300 transition-all duration-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Sales Volume</p>
                            <h3 className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                                {formatCurrency(stats.amounts.gross)}
                            </h3>
                        </div>
                        <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600 ring-1 ring-indigo-500/10">
                            <Coins className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 mt-4">
                        <TrendingUp className="h-3.5 w-3.5 text-indigo-500" />
                        <span>Cumulative orders placed ({stats.counts.total} orders)</span>
                    </div>
                </div>

                {/* 2. Admin Commission (30% Split) */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md hover:border-slate-300 transition-all duration-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Admin Commission (30%)</p>
                            <h3 className="text-2xl font-black text-emerald-600 tracking-tight mt-1">
                                {formatCurrency(stats.earnings.adminCommission)}
                            </h3>
                        </div>
                        <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600 ring-1 ring-emerald-500/10">
                            <ShieldCheck className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 mt-4">
                        <Info className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Net platform profit from active orders</span>
                    </div>
                </div>

                {/* 3. Seller Net Payouts (70% Split) */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md hover:border-slate-300 transition-all duration-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Seller Share (70%)</p>
                            <h3 className="text-2xl font-black text-indigo-600 tracking-tight mt-1">
                                {formatCurrency(stats.earnings.sellerPayouts)}
                            </h3>
                        </div>
                        <div className="rounded-lg bg-blue-50 p-2.5 text-indigo-500 ring-1 ring-indigo-500/10">
                            <Wallet className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 mt-4">
                        <Info className="h-3.5 w-3.5 text-indigo-400" />
                        <span>Earnings allocated for seller distribution</span>
                    </div>
                </div>

                {/* 4. Active Shipping Collected */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md hover:border-slate-300 transition-all duration-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Shipping Collected</p>
                            <h3 className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                                {formatCurrency(stats.earnings.shippingCollected)}
                            </h3>
                        </div>
                        <div className="rounded-lg bg-slate-50 p-2.5 text-slate-600 ring-1 ring-slate-500/10">
                            <DollarSign className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 mt-4">
                        <Info className="h-3.5 w-3.5 text-slate-400" />
                        <span>Shipping fees from non-cancelled orders</span>
                    </div>
                </div>

            </div>

            {/* ─── DETAILED REVENUE SPLITS GRID ─── */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                
                {/* A. Revenue by Order Status */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
                        <ShoppingBag className="h-4 w-4 text-primary" />
                        Revenue by Order Status
                    </h3>
                    <div className="space-y-3.5 text-xs">
                        {/* Successful / Delivered */}
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2 font-semibold">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                Successful (Delivered)
                            </span>
                            <div className="text-right">
                                <p className="font-extrabold text-slate-800">{formatCurrency(stats.amounts.successful)}</p>
                                <p className="text-[9px] text-slate-400 font-bold">{stats.counts.delivered} orders</p>
                            </div>
                        </div>

                        {/* In Process */}
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2 font-semibold">
                                <span className="h-2 w-2 rounded-full bg-blue-500" />
                                In Process (Active)
                            </span>
                            <div className="text-right">
                                <p className="font-extrabold text-slate-800">{formatCurrency(stats.amounts.inProcess)}</p>
                                <p className="text-[9px] text-slate-400 font-bold">{stats.counts.inProcess} orders</p>
                            </div>
                        </div>

                        {/* Cancelled */}
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2 font-semibold">
                                <span className="h-2 w-2 rounded-full bg-rose-500" />
                                Cancelled Orders
                            </span>
                            <div className="text-right">
                                <p className="font-extrabold text-rose-600">{formatCurrency(stats.amounts.cancelled)}</p>
                                <p className="text-[9px] text-slate-400 font-bold">{stats.counts.cancelled} orders</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* B. Revenue by Payment Method */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
                        <Coins className="h-4 w-4 text-primary" />
                        Revenue by Payment Method
                    </h3>
                    <div className="space-y-4 text-xs pt-1">
                        {/* Online Payments */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-extrabold text-slate-800 capitalize">Online Payments</p>
                                <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Card / UPI / NetBanking Volume</p>
                            </div>
                            <p className="font-extrabold text-slate-800 text-sm">{formatCurrency(stats.amounts.online)}</p>
                        </div>

                        {/* Cash on Delivery (COD) */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-extrabold text-slate-800 capitalize">Cash on Delivery (COD)</p>
                                <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Offline collected volume</p>
                            </div>
                            <p className="font-extrabold text-slate-800 text-sm">{formatCurrency(stats.amounts.cod)}</p>
                        </div>
                    </div>
                </div>

                {/* C. Refunds Audit (Cancelled Online Orders) */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5 text-rose-500">
                        <AlertTriangle className="h-4 w-4 text-rose-400" />
                        Refunds Audit (Online Cancelled)
                    </h3>
                    <div className="space-y-4 text-xs pt-1">
                        {/* Total Refunded */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-extrabold text-slate-800 capitalize">Total Refunded</p>
                                <p className="text-[9px] text-emerald-600 font-bold mt-0.5">Marked & completed refunds</p>
                            </div>
                            <p className="font-black text-emerald-600 text-sm">{formatCurrency(stats.amounts.refunded)}</p>
                        </div>

                        {/* Total Pending Refund */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-extrabold text-slate-800 capitalize">Pending Refund Action</p>
                                <p className="text-[9px] text-orange-600 font-bold mt-0.5">Awaiting admin action</p>
                            </div>
                            <p className="font-black text-orange-600 text-sm">{formatCurrency(stats.amounts.pendingRefund)}</p>
                        </div>
                    </div>
                </div>

            </div>

            {/* ─── DETAILED TRANSACTIONS TABLE ─── */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <ShoppingBag className="h-4.5 w-4.5 text-slate-500" />
                        <div>
                            <h3 className="text-xs font-bold text-slate-800">Financial Ledger</h3>
                            <p className="text-[9px] text-slate-400 mt-0.5">Order payouts, commissions, and transaction statuses</p>
                        </div>
                    </div>
                    
                    {/* Filters form */}
                    <div className="flex items-center gap-3">
                        {/* Status Filter */}
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                handleFilterChange(e.target.value, paymentFilter);
                            }}
                            className="rounded border border-slate-200 bg-white py-1 px-2.5 text-[10px] font-bold text-slate-650 focus:border-primary focus:outline-none"
                        >
                            <option value="all">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>

                        {/* Payment Method Filter */}
                        <select
                            value={paymentFilter}
                            onChange={(e) => {
                                setPaymentFilter(e.target.value);
                                handleFilterChange(statusFilter, e.target.value);
                            }}
                            className="rounded border border-slate-200 bg-white py-1 px-2.5 text-[10px] font-bold text-slate-650 focus:border-primary focus:outline-none"
                        >
                            <option value="all">All Payments</option>
                            <option value="cod">COD</option>
                            <option value="online">Online</option>
                        </select>

                        <button
                            type="button"
                            onClick={() => {
                                setStatusFilter('all');
                                setPaymentFilter('all');
                                router.get(route('admin.income'), {}, { preserveState: false });
                            }}
                            title="Reset Filters"
                            className="p-1 rounded border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors"
                        >
                            <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/20 text-[9px] font-bold text-slate-450 uppercase tracking-wider">
                                <th className="px-5 py-3.5">Order ID</th>
                                <th className="px-5 py-3.5">Customer</th>
                                <th className="px-5 py-3.5">Payment Method</th>
                                <th className="px-5 py-3.5">Total Amount</th>
                                <th className="px-5 py-3.5">Admin Comm (30%)</th>
                                <th className="px-5 py-3.5">Seller Share (70%)</th>
                                <th className="px-5 py-3.5">Order Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                            {transactions.data.length > 0 ? (
                                transactions.data.map((order) => {
                                    const { adminCommission, sellerPayout } = getRowCommissionSplits(order);
                                    const payment = order.payment || {};
                                    return (
                                        <tr key={order.id} className="hover:bg-slate-50/40 transition-colors">
                                            <td className="px-5 py-3 font-mono text-[11px] font-bold text-slate-700">
                                                #{order.order_number}
                                            </td>
                                            <td className="px-5 py-3">
                                                <p className="font-semibold text-slate-800 capitalize leading-tight">
                                                    {order.user?.name || 'Guest User'}
                                                </p>
                                                <p className="text-[9px] text-slate-400 mt-0.5">{order.user?.email}</p>
                                            </td>
                                            <td className="px-5 py-3">
                                                <div className="space-y-0.5">
                                                    <span className="font-extrabold capitalize text-slate-700">
                                                        {payment.payment_method || 'cod'}
                                                    </span>
                                                    {payment.payment_method === 'online' && (
                                                        <span className={`block text-[9px] font-bold uppercase tracking-wider ${
                                                            payment.payment_status === 'refunded'
                                                                ? 'text-rose-500'
                                                                : 'text-slate-400'
                                                        }`}>
                                                            {payment.payment_status}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-5 py-3 font-extrabold text-slate-850">
                                                {formatCurrency(order.total)}
                                            </td>
                                            <td className="px-5 py-3 font-bold text-emerald-600">
                                                {formatCurrency(adminCommission)}
                                            </td>
                                            <td className="px-5 py-3 font-bold text-indigo-600">
                                                {formatCurrency(sellerPayout)}
                                            </td>
                                            <td className="px-5 py-3">
                                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-extrabold capitalize border ${statusColors[order.status] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-right">
                                                <ViewButton href={route('admin.orders.show', order.id)} />
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="8" className="px-5 py-10 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <Coins className="h-8 w-8 text-slate-300" />
                                            <p className="font-bold">No transactions found matching filters.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ─── PAGINATION ─── */}
            {transactions.links && transactions.links.length > 3 && (
                <div className="flex justify-center">
                    <div className="inline-flex rounded-lg border border-slate-200 bg-white overflow-hidden">
                        {transactions.links.map((link, i) => {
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
                                            : 'text-slate-650 hover:bg-slate-50 hover:text-slate-800'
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
};

IncomeIndex.layout = (page) => <AdminLayout children={page} noCard={true} />;

export default IncomeIndex;
