import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import PageHeader from '@/components/PageHeader';
import Searchbar from '@/components/Searchbar';
import { formatCurrency } from '@/utils/helpers';
import { 
    Wallet, 
    CheckCircle2, 
    Clock, 
    AlertCircle, 
    ArrowUpRight, 
    Check
} from 'lucide-react';

export default function Index({ seller, stats, transactions = [] }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [requestingId, setRequestingId] = useState(null);

    const handleRequestPayout = (id) => {
        setRequestingId(id);
        router.post(route('seller.orders.requestPayout', id), {}, {
            preserveScroll: true,
            onFinish: () => {
                setRequestingId(null);
            }
        });
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const getPayoutStatusBadge = (status, orderStatus) => {
        if (status === 'paid') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-100">
                    <Check className="h-3 w-3 text-emerald-500" />
                    Paid
                </span>
            );
        } else if (status === 'requested') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase bg-amber-50 text-amber-700 border border-amber-100">
                    <Clock className="h-3 w-3 text-amber-500" />
                    Requested
                </span>
            );
        } else {
            // Pending
            if (orderStatus === 'delivered') {
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase bg-blue-50 text-blue-700 border border-blue-100">
                        <AlertCircle className="h-3 w-3 text-blue-500" />
                        Available
                    </span>
                );
            } else {
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase bg-slate-100 text-slate-500 border border-slate-200">
                        <Clock className="h-3 w-3 text-slate-400" />
                        Awaiting Del.
                    </span>
                );
            }
        }
    };

    const getOrderStatusBadge = (status) => {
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

    // Filter transactions by search query
    const filteredTransactions = transactions.filter(t => 
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.order_number.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-4 text-slate-700 animate-fade-in">
            <Head title="Seller Wallet & Earnings" />

            <PageHeader
                title="Earnings & Wallet"
                subtitle="Track your book sales revenue, verify payout logs, and request payout to your bank account."
                icon={Wallet}
                iconBg="bg-primary/10"
                iconColor="text-primary"
            />

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* 1. Total Earning */}
                <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Total Sales Earning</p>
                            <h3 className="text-2xl font-black text-slate-900 leading-tight">{formatCurrency(stats.total_earnings)}</h3>
                        </div>
                        <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                            ₹
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-3">Excludes cancelled order items</p>
                </div>

                {/* 2. Paid Balance */}
                <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Transferred (Paid)</p>
                            <h3 className="text-2xl font-black text-emerald-600 leading-tight">{formatCurrency(stats.paid_balance)}</h3>
                        </div>
                        <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                            <CheckCircle2 className="h-4.5 w-4.5" />
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-3">Transferred to your bank account</p>
                </div>

                {/* 3. Processing Balance */}
                <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Requested (Processing)</p>
                            <h3 className="text-2xl font-black text-amber-600 leading-tight">{formatCurrency(stats.requested_balance)}</h3>
                        </div>
                        <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                            <Clock className="h-4.5 w-4.5" />
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-3">Awaiting admin transaction verify</p>
                </div>

                {/* 4. Pending / Available */}
                <div className="bg-gradient-to-br from-primary/5 to-white border border-primary/20 p-5 rounded-xl shadow-xs relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <p className="text-[10px] font-extrabold uppercase text-primary/80 tracking-wider">Available for Payout</p>
                            <h3 className="text-2xl font-black text-primary leading-tight">{formatCurrency(stats.pending_balance)}</h3>
                        </div>
                        <div className="h-8 w-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold shadow-md shadow-primary/20">
                            <ArrowUpRight className="h-4.5 w-4.5" />
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-3">From successfully delivered orders</p>
                </div>

            </div>

            {/* Search Bar */}
            {(transactions.length > 0 || searchQuery) && (
                <div className="flex flex-col sm:flex-row gap-3">
                    <Searchbar
                        placeholder="Search by Book or Order..."
                        value={searchQuery}
                        onChange={setSearchQuery}
                        onClear={() => setSearchQuery('')}
                        focusClass="focus:border-primary focus:ring-primary"
                        className="relative flex-1 max-w-md"
                    />
                </div>
            )}

            {/* Transactions Table */}
            {filteredTransactions.length > 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                    <th className="px-4 py-2.5">Order Number</th>
                                    <th className="px-4 py-2.5">Book Details</th>
                                    <th className="px-4 py-2.5">Net Earning</th>
                                    <th className="px-4 py-2.5 text-center">Order Status</th>
                                    <th className="px-4 py-2.5 text-center">Payout Status</th>
                                    <th className="px-4 py-2.5 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-slate-700">
                                {filteredTransactions.map((tx) => (
                                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-4 py-3 align-top font-medium pt-4">
                                            <span className="font-mono font-bold text-slate-800 uppercase tracking-tight">#{tx.order_number}</span>
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <p className="font-bold text-slate-800 text-[11px] truncate max-w-[250px]" title={tx.title}>
                                                {tx.title}
                                            </p>
                                            <p className="text-[10px] text-slate-400 mt-1 font-semibold">Sold on {formatDate(tx.created_at)}</p>
                                        </td>
                                        <td className="px-4 py-3 align-top font-bold text-slate-900 text-[11px] pt-4">
                                            {formatCurrency(tx.seller_earning)}
                                        </td>
                                        <td className="px-4 py-3 align-top text-center pt-3.5">
                                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold capitalize ${getOrderStatusBadge(tx.order_status)}`}>
                                                {tx.order_status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 align-top text-center pt-3.5">
                                            {getPayoutStatusBadge(tx.payout_status, tx.order_status)}
                                        </td>
                                        <td className="px-4 py-3 align-top text-center pt-3">
                                            {tx.payout_status === 'pending' && tx.order_status === 'delivered' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRequestPayout(tx.id)}
                                                    disabled={requestingId === tx.id}
                                                    className="inline-flex h-7 px-3.5 items-center justify-center rounded-lg bg-primary hover:bg-primary/95 text-[10px] font-extrabold text-white transition-all cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
                                                >
                                                    {requestingId === tx.id ? 'Requesting...' : 'Request Payout'}
                                                </button>
                                            ) : tx.payout_status === 'pending' ? (
                                                <span className="text-[10px] text-slate-400 font-bold inline-block pt-1.5" title="Order must be delivered before requesting payment.">
                                                    Locked 🔒
                                                </span>
                                            ) : (
                                                <span className="text-[10px] text-slate-400 font-bold inline-block pt-1.5">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* Simple Empty State */
                <div className="border border-dashed border-slate-200 rounded-xl p-12 text-center bg-white space-y-3">
                    <p className="text-sm font-bold text-slate-700">
                        {searchQuery ? 'No transactions match your search query' : 'No transaction logs found'}
                    </p>
                    <p className="text-xs text-slate-400">
                        {searchQuery 
                            ? 'Try searching with a different book title or order number.' 
                            : 'Your book sales and payouts history will be cataloged here.'}
                    </p>
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="inline-flex h-8 px-4 items-center justify-center rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-600 transition-all cursor-pointer shadow-xs active:scale-95 mt-2"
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
