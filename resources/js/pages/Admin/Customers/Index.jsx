import React, { useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import AdminSearchbar from '@/components/AdminSearchbar';
import AdminHeader from '@/components/AdminHeader';
import { Link } from '@inertiajs/react';
import { User, Mail, Phone, Calendar, Eye, Edit2 } from 'lucide-react';

const Customers = ({ customers = [] }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');

    // --- Statistics ---
    const totalCount = customers.length;
    const activeCount = customers.length;

    // --- Filter customer list ---
    const filteredCustomers = customers.filter(customer => {
        const term = searchQuery.toLowerCase();
        return (
            customer.name?.toLowerCase().includes(term) ||
            customer.email?.toLowerCase().includes(term) ||
            customer.mobile?.includes(term)
        );
    });

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };


    return (
        <div className="space-y-4 animate-fade-in">
            {/* ─── TITLE SECTION ─── */}
            <AdminHeader
                title="Registered Customers"
                subtitle="View, search, and monitor buyers signed up on the KitabiAdda bookstore platform."
            />

            {/* ─── QUICK METRICS GRID ─── */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Customer Accounts</span>
                    <h3 className="text-lg font-bold text-slate-800 mt-1">{totalCount} Users</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Active Buyers</span>
                    <h3 className="text-lg font-bold text-emerald-600 mt-1">{activeCount} Users</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
                    <span className="text-[10px] font-bold text-indigo-500/70 uppercase tracking-wider">Avg Transaction Value</span>
                    <h3 className="text-lg font-bold text-indigo-600 mt-1">₹480 / order</h3>
                </div>
            </div>

            {/* ─── FILTER CONTROL BAR ─── */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-200 pb-3">
                {/* Status Indicator Tabs */}
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">
                        Total Matches: <span className="text-indigo-600">{filteredCustomers.length}</span>
                    </span>
                </div>

                <AdminSearchbar
                    placeholder="Search customers by name, email, phone..."
                    value={searchQuery}
                    onChange={setSearchQuery}
                    onClear={() => setSearchQuery('')}
                    className="relative max-w-xs w-full"
                />
            </div>

            {/* ─── TABLE VIEW ─── */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase">
                                <th className="px-4 py-2.5">Customer</th>
                                <th className="px-4 py-2.5">Contact Info</th>
                                <th className="px-4 py-2.5">Account Created</th>
                                <th className="px-4 py-2.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                            {filteredCustomers.length > 0 ? (
                                filteredCustomers.map((customer) => (
                                    <tr key={customer.id} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="px-4 py-2.5">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
                                                    {customer.name ? customer.name.substring(0, 2).toUpperCase() : 'CU'}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 text-sm leading-none">
                                                        {customer.name}
                                                    </p>
                                                    <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                                                        User ID: #{customer.id}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5 space-y-1">
                                            <div className="flex items-center gap-1.5 text-slate-500">
                                                <Mail className="h-3.5 w-3.5 text-slate-400" />
                                                <a href={`mailto:${customer.email}`} className="hover:underline hover:text-indigo-600">
                                                    {customer.email}
                                                </a>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-slate-500">
                                                <Phone className="h-3.5 w-3.5 text-slate-400" />
                                                <span>{customer.mobile || 'N/A'}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5 text-slate-500">
                                            <div className="flex items-center gap-1.5">
                                                <Calendar className="h-3.5 w-3.5 text-slate-450" />
                                                <span>{formatDate(customer.created_at)}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5 text-right space-x-1 whitespace-nowrap">
                                            <Link
                                                href={route('admin.customers.show', customer.id)}
                                                className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-colors cursor-pointer"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                View
                                            </Link>
                                            <Link
                                                href={route('admin.customers.show', customer.id)}
                                                className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 transition-colors cursor-pointer"
                                            >
                                                <Edit2 className="h-3.5 w-3.5" />
                                                Edit
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-4 py-8 text-center text-slate-400">
                                        No customer accounts match your search parameters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

Customers.layout = (page) => <AdminLayout children={page} noCard={true} />;

export default Customers;
