import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import PageHeader from '@/components/PageHeader';
import { formatCurrency } from '@/utils/helpers';
import { 
    Wallet, 
    Check, 
    Clock, 
    AlertCircle, 
    Store,
    CheckCircle2
} from 'lucide-react';

export default function Index({ payout_requests = [], payout_history = [] }) {
    const [processingId, setProcessingId] = useState(null);
    const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'history'

    const handleMarkPaid = (id) => {
        setProcessingId(id);
        router.post(route('admin.payouts.pay', id), {}, {
            preserveScroll: true,
            onFinish: () => {
                setProcessingId(null);
            }
        });
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const totalRequestedAmount = payout_requests.reduce((sum, item) => sum + parseFloat(item.seller_earning), 0);
    const totalHistoryAmount = payout_history.reduce((sum, item) => sum + parseFloat(item.seller_earning), 0);

    const currentList = activeTab === 'pending' ? payout_requests : payout_history;

    return (
        <div className="space-y-6 text-slate-700 animate-fade-in">
            <Head title="Admin Payout Requests" />

            <PageHeader
                title={
                    <span className="flex items-center gap-2">
                        <Wallet className="h-6 w-6 text-primary" />
                        Seller Payout Requests Manager
                    </span>
                }
                subtitle="Review, verify, and confirm payout transactions requested by sellers for delivered book orders."
                border={true}
            />

            {/* Statistics Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* 1. Total Requests Pending */}
                <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-xs relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <p className="text-[10px] font-extrabold capitalize text-slate-400 tracking-wider">Active Payout Requests</p>
                            <h3 className="text-2xl font-black text-slate-900 leading-tight">{payout_requests.length}</h3>
                        </div>
                        <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                            <Clock className="h-4.5 w-4.5 animate-pulse" />
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-3">Awaiting bank transfer verification</p>
                </div>

                {/* 2. Total Pending Amount */}
                <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-xs relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <p className="text-[10px] font-extrabold capitalize text-slate-400 tracking-wider">Total Requested Volume</p>
                            <h3 className="text-2xl font-black text-primary leading-tight">{formatCurrency(totalRequestedAmount)}</h3>
                        </div>
                        <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                            ₹
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-3">Sum of requested net earnings</p>
                </div>

                {/* 3. Total Paid History Volume */}
                <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-xs relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <p className="text-[10px] font-extrabold capitalize text-slate-400 tracking-wider">Total Settled Volume (History)</p>
                            <h3 className="text-2xl font-black text-emerald-600 leading-tight">{formatCurrency(totalHistoryAmount)}</h3>
                        </div>
                        <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                            <CheckCircle2 className="h-4.5 w-4.5" />
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-3">Total payout volume settled with sellers</p>
                </div>
            </div>

            {/* Requests & History Card */}
            <div className="bg-white border border-slate-150 rounded-2xl p-5 space-y-4">
                
                {/* Tab controls */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex gap-4">
                        <button
                            onClick={() => setActiveTab('pending')}
                            className={`pb-2 text-xs font-bold capitalize tracking-wider border-b-2 transition-all cursor-pointer ${
                                activeTab === 'pending'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            Active Requests ({payout_requests.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('history')}
                            className={`pb-2 text-xs font-bold capitalize tracking-wider border-b-2 transition-all cursor-pointer ${
                                activeTab === 'history'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            Payout History ({payout_history.length})
                        </button>
                    </div>
                </div>

                {currentList.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-150 text-[9px] capitalize tracking-wider text-slate-400 font-black">
                                    <th className="p-3">Order ID</th>
                                    <th className="p-3">Seller / Shop</th>
                                    <th className="p-3">Earning Amount</th>
                                    <th className="p-3">{activeTab === 'pending' ? 'Requested At' : 'Paid At'}</th>
                                    <th className="p-3 text-right">{activeTab === 'pending' ? 'Actions' : 'Status'}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-semibold text-slate-650">
                                {currentList.map((tx) => (
                                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                                        {/* Order details linked to order details */}
                                        <td className="p-3 font-mono font-bold capitalize">
                                            {tx.order_id ? (
                                                <Link 
                                                    href={route('admin.orders.show', tx.order_id)} 
                                                    className="text-primary hover:underline hover:text-primary/80 transition-colors"
                                                >
                                                    #{tx.order_number}
                                                </Link>
                                            ) : (
                                                <span>#{tx.order_number}</span>
                                            )}
                                        </td>
                                        
                                        {/* Seller shop & profile details linked to seller profile */}
                                        <td className="p-3">
                                            <div className="space-y-0.5">
                                                <p className="font-extrabold text-slate-800 text-xs flex items-center gap-1">
                                                    <Store className="h-3.5 w-3.5 text-primary shrink-0" />
                                                    {tx.seller.id ? (
                                                        <Link 
                                                            href={route('admin.sellers.show', tx.seller.id)} 
                                                            className="hover:text-primary hover:underline transition-colors"
                                                        >
                                                            {tx.seller.shop_name}
                                                        </Link>
                                                    ) : (
                                                        <span>{tx.seller.shop_name}</span>
                                                    )}
                                                </p>
                                                <p className="text-[10px] text-slate-500 font-medium capitalize">
                                                    Owner:{' '}
                                                    {tx.seller.id ? (
                                                        <Link 
                                                            href={route('admin.sellers.show', tx.seller.id)} 
                                                            className="font-bold text-slate-700 hover:text-primary hover:underline transition-colors"
                                                        >
                                                            {tx.seller.name}
                                                        </Link>
                                                    ) : (
                                                        <span className="font-bold text-slate-700">{tx.seller.name}</span>
                                                    )}
                                                </p>
                                                {tx.seller.mobile && (
                                                    <p className="text-[9px] text-slate-400 font-medium font-mono">
                                                        Phone: {tx.seller.mobile}
                                                    </p>
                                                )}
                                            </div>
                                        </td>

                                        {/* Seller Net Earning amount */}
                                        <td className="p-3">
                                            <p className="font-black text-slate-900 text-sm">{formatCurrency(tx.seller_earning)}</p>
                                            <p className="text-[8px] text-slate-400 font-semibold leading-none">(Commission cut: {formatCurrency(tx.admin_commission_amount)})</p>
                                        </td>

                                        {/* Date column (requested_at or paid_at) */}
                                        <td className="p-3 text-slate-500 font-medium">
                                            {activeTab === 'pending' 
                                                ? formatDate(tx.payout_requested_at) 
                                                : (tx.payout_paid_at ? formatDate(tx.payout_paid_at) : 'N/A')
                                            }
                                        </td>

                                        {/* Actions cell (action button or status badge) */}
                                        <td className="p-3 text-right">
                                            {activeTab === 'pending' ? (
                                                tx.seller.bank_account ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleMarkPaid(tx.id)}
                                                        disabled={processingId === tx.id}
                                                        className="px-3 py-1.5 rounded-lg text-[10px] font-black capitalize tracking-wider bg-emerald-500 text-white hover:bg-emerald-600 shadow-md shadow-emerald-100 hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1 ml-auto"
                                                    >
                                                        <Check className="h-3.5 w-3.5" />
                                                        {processingId === tx.id ? 'Processing...' : 'Confirm Paid'}
                                                    </button>
                                                ) : (
                                                    <button
                                                        disabled
                                                        className="px-3 py-1.5 rounded-lg text-[10px] font-black capitalize tracking-wider bg-slate-100 text-slate-400 border cursor-not-allowed ml-auto"
                                                        title="Bank details missing for this seller"
                                                    >
                                                        Blocked
                                                    </button>
                                                )
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold capitalize bg-emerald-50 text-emerald-700 border border-emerald-100 ml-auto">
                                                    <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                                                    Paid
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    activeTab === 'pending' ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50/50 border border-dashed border-slate-200 rounded-xl">
                            <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-2" />
                            <p className="text-xs font-bold text-slate-500">Payout Requests Queue is clean!</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">There are no outstanding payout requests from sellers currently.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50/50 border border-dashed border-slate-200 rounded-xl">
                            <Wallet className="h-8 w-8 text-slate-350 mb-2" />
                            <p className="text-xs font-bold text-slate-500">No payout history logged yet</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">Completed payout transactions will be cataloged here.</p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
}

Index.layout = (page) => <AdminLayout children={page} noCard={true} />;

