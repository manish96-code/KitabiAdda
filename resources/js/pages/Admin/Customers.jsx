import React, { useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { 
    User, 
    Search, 
    Mail, 
    Phone, 
    Calendar, 
    ShieldAlert, 
    UserCheck,
    Filter,
    MoreVertical
} from 'lucide-react';
import toast from 'react-hot-toast';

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

    const handleAction = (name, actionType) => {
        toast.success(`Action "${actionType}" simulated on customer: ${name}`);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* ─── TITLE SECTION ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                        Registered Customers
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        View, search, and monitor buyers signed up on the KitabiAdda bookstore platform.
                    </p>
                </div>
            </div>

            {/* ─── QUICK METRICS GRID ─── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Customer Accounts</span>
                    <h3 className="text-xl font-bold text-slate-800 mt-1">{totalCount} Users</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Active Buyers</span>
                    <h3 className="text-xl font-bold text-emerald-600 mt-1">{activeCount} Users</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">Avg Transaction Value</span>
                    <h3 className="text-xl font-bold text-indigo-600 mt-1">₹480 / order</h3>
                </div>
            </div>

            {/* ─── FILTER CONTROL BAR ─── */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-4">
                {/* Status Indicator Tabs */}
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">
                        Total Matches: <span className="text-indigo-600">{filteredCustomers.length}</span>
                    </span>
                </div>

                {/* Search Bar */}
                <div className="relative max-w-xs w-full">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Search className="h-4 w-4" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search customers by name, email, phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-9 text-xs text-slate-700 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
                    />
                </div>
            </div>

            {/* ─── TABLE VIEW ─── */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase">
                                <th className="px-6 py-4">Customer</th>
                                <th className="px-6 py-4">Contact Info</th>
                                <th className="px-6 py-4">Account Created</th>
                                <th className="px-6 py-4">Role / Permissions</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                            {filteredCustomers.length > 0 ? (
                                filteredCustomers.map((customer) => (
                                    <tr key={customer.id} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="px-6 py-4">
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
                                        <td className="px-6 py-4 space-y-1">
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
                                        <td className="px-6 py-4 text-slate-500">
                                            <div className="flex items-center gap-1.5">
                                                <Calendar className="h-3.5 w-3.5 text-slate-450" />
                                                <span>{formatDate(customer.created_at)}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[9px] font-bold text-indigo-700 uppercase tracking-wider">
                                                Customer
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-1 whitespace-nowrap">
                                            <button
                                                onClick={() => handleAction(customer.name, 'Send Promo Email')}
                                                className="inline-flex h-8 px-2.5 items-center justify-center rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
                                            >
                                                Send Mail
                                            </button>
                                            <button
                                                onClick={() => handleAction(customer.name, 'Flag Account')}
                                                className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-md border border-rose-100 bg-rose-50 text-xs font-semibold text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-colors cursor-pointer"
                                                title="Flag Account for activity review"
                                            >
                                                <ShieldAlert className="h-3.5 w-3.5" />
                                                <span>Flag</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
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

Customers.layout = AdminLayout;

export default Customers;
