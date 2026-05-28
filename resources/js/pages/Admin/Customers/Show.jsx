import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../../layouts/AdminLayout';
import {
    ArrowLeft, ShoppingBag, CreditCard, Package, Clock
} from 'lucide-react';
import { formatCurrency } from '../../../utils/helpers';
import CustomerProfile from '@/components/CustomerProfile';

export default function Show({ customer, orders = [], totalSpent = 0 }) {
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric', month: 'short', day: 'numeric',
        });
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'delivered': return 'bg-emerald-100 text-emerald-700';
            case 'cancelled': return 'bg-rose-100 text-rose-700';
            case 'pending':   return 'bg-amber-100 text-amber-700';
            default:          return 'bg-blue-100 text-blue-700';
        }
    };

    return (
        <div className="space-y-6">
            <Head title={`Customer — ${customer.name}`} />

            {/* ── Page Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 gap-4">
                <div className="space-y-1">
                    <Link
                        href={route('admin.customers')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Customers
                    </Link>
                    <h2 className="text-xl font-bold text-slate-800">Customer Profile</h2>
                </div>
            </div>

            {/* ── Top Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Orders</span>
                    <h3 className="text-2xl font-black text-slate-800 mt-1">{orders.length}</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Total Spent</span>
                    <h3 className="text-2xl font-black text-indigo-700 mt-1">{formatCurrency(totalSpent)}</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Member Since</span>
                    <h3 className="text-base font-black text-emerald-700 mt-1">{formatDate(customer.created_at)}</h3>
                </div>
            </div>

            {/* ── Shared Profile + Address Section ── */}
            <CustomerProfile
                customer={customer}
                addresses={customer.addresses || []}
                profileUpdateUrl={route('admin.customers.update', customer.id)}
            />

            {/* ── Order History ── */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-indigo-500" />
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Order History</h3>
                </div>
                {orders.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                                    <th className="px-5 py-3">Order #</th>
                                    <th className="px-5 py-3">Date</th>
                                    <th className="px-5 py-3">Items</th>
                                    <th className="px-5 py-3">Total</th>
                                    <th className="px-5 py-3 text-center">Status</th>
                                    <th className="px-5 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-600">
                                {orders.map(order => (
                                    <tr key={order.id} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="px-5 py-3 font-mono font-bold text-slate-800 uppercase">
                                            {order.order_number}
                                        </td>
                                        <td className="px-5 py-3 text-slate-500">
                                            {formatDate(order.created_at)}
                                        </td>
                                        <td className="px-5 py-3 font-bold text-slate-700">
                                            {order.items?.length ?? 0} {order.items?.length === 1 ? 'book' : 'books'}
                                        </td>
                                        <td className="px-5 py-3 font-bold text-indigo-700">
                                            {formatCurrency(order.total)}
                                        </td>
                                        <td className="px-5 py-3 text-center">
                                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold capitalize ${getStatusClass(order.status)}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-right">
                                            <Link
                                                href={route('admin.orders.show', order.id)}
                                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                                            >
                                                <Package className="h-3 w-3" />
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="py-16 text-center">
                        <ShoppingBag className="h-8 w-8 text-slate-200 mx-auto mb-3" />
                        <p className="text-sm font-bold text-slate-500">No orders placed yet</p>
                        <p className="text-xs text-slate-400 mt-1">This customer hasn't made any purchases.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

Show.layout = (page) => <AdminLayout children={page} />;
