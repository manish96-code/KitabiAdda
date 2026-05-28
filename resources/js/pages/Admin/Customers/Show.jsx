import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../../layouts/AdminLayout';
import {
    ArrowLeft, User, Mail, Phone, Calendar, MapPin,
    ShoppingBag, CreditCard, Package, Edit2, Clock
} from 'lucide-react';
import { formatCurrency } from '../../../utils/helpers';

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

    const initials = customer.name
        ? customer.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
        : 'CU';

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
                <Link
                    href={route('admin.customers.edit', customer.id)}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-500/20 hover:bg-indigo-700 transition-colors"
                >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit Profile
                </Link>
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* ── Left: Account Info ── */}
                <div className="lg:col-span-1 space-y-5">

                    {/* Avatar + Basic */}
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="h-14 w-14 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xl font-black shrink-0">
                                {initials}
                            </div>
                            <div>
                                <p className="font-bold text-slate-800 text-base capitalize">{customer.name}</p>
                                <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-[9px] font-bold text-indigo-700 uppercase tracking-wider">
                                    Customer
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs">
                            <div className="flex items-start gap-2.5 text-slate-600">
                                <Mail className="h-3.5 w-3.5 mt-0.5 shrink-0 text-slate-400" />
                                <span className="break-all">{customer.email}</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-slate-600">
                                <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                <span>{customer.mobile || 'Not provided'}</span>
                            </div>
                            {customer.gender && (
                                <div className="flex items-center gap-2.5 text-slate-600">
                                    <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    <span className="capitalize">{customer.gender}</span>
                                </div>
                            )}
                            {customer.dob && (
                                <div className="flex items-center gap-2.5 text-slate-600">
                                    <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    <span>DOB: {formatDate(customer.dob)}</span>
                                </div>
                            )}
                            <div className="flex items-center gap-2.5 text-slate-500">
                                <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                <span>Joined: {formatDateTime(customer.created_at)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Saved Addresses */}
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                        <h3 className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                            <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                            Saved Addresses
                        </h3>
                        {customer.addresses && customer.addresses.length > 0 ? (
                            <div className="space-y-3">
                                {customer.addresses.map((addr, i) => (
                                    <div key={addr.id} className="text-[11px] text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-3 border border-slate-100">
                                        <p className="font-bold text-slate-800 capitalize">{addr.receiver_name}</p>
                                        <p className="text-slate-500">{addr.receiver_phone}</p>
                                        <p className="text-slate-600 mt-1">
                                            {addr.address_line_1}
                                            {addr.address_line_2 && `, ${addr.address_line_2}`}
                                        </p>
                                        <p className="capitalize">{addr.city}, {addr.state} — <span className="font-mono font-bold">{addr.pincode}</span></p>
                                        {addr.is_default && (
                                            <span className="mt-1.5 inline-block text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">
                                                Default
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400 text-center py-4">No saved addresses</p>
                        )}
                    </div>
                </div>

                {/* ── Right: Order History ── */}
                <div className="lg:col-span-2">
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
            </div>
        </div>
    );
}

Show.layout = (page) => <AdminLayout children={page} />;
