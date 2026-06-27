import React, { useState, useEffect } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import Searchbar from '@/components/Searchbar';
import PageHeader from '@/components/PageHeader';
import { Link, router } from '@inertiajs/react';
import ViewButton from '@/components/ViewButton';
import EditButton from '@/components/EditButton';
import { User, Mail, Phone, Calendar, Edit2 } from 'lucide-react';
import Pagination from '@/components/Pagination';

const Customers = ({ customers = { data: [], links: [], current_page: 1, last_page: 1, total: 0 }, filters = {}, stats = { totalCount: 0, activeCount: 0 } }) => {
    const [searchQuery, setSearchQuery] = useState(filters.search || '');

    // --- Statistics ---
    const totalCount = stats.totalCount || 0;
    const activeCount = stats.activeCount || 0;

    // --- Server-side Search ---
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(route('admin.customers'), {
                search: searchQuery || undefined,
            }, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 400);
        return () => clearTimeout(timeout);
    }, [searchQuery]);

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
            <PageHeader
                title="Registered Customers"
                subtitle="View, search, and monitor buyers signed up on the KitabiAdda bookstore platform."
            />

            {/* ─── QUICK METRICS GRID ─── */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-slate-400 capitalize tracking-wider">Total Customer Accounts</span>
                    <h3 className="text-lg font-bold text-slate-800 mt-1">{totalCount} Users</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-emerald-500 capitalize tracking-wider">Active Buyers</span>
                    <h3 className="text-lg font-bold text-emerald-600 mt-1">{activeCount} Users</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-primary/70 capitalize tracking-wider">Avg Transaction Value</span>
                    <h3 className="text-lg font-bold text-primary mt-1">₹480 / order</h3>
                </div>
            </div>

            {/* ─── FILTER CONTROL BAR ─── */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-200 pb-3">
                {/* Status Indicator Tabs */}
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">
                        Total Matches: <span className="text-primary">{customers.total}</span>
                    </span>
                </div>

                <Searchbar
                    placeholder="Search customers by name, email, phone..."
                    value={searchQuery}
                    onChange={setSearchQuery}
                    onClear={() => setSearchQuery('')}
                    className="relative max-w-xs w-full"
                />
            </div>

            {/* ─── TABLE VIEW ─── */}
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/50 text-[10px] font-bold text-slate-400 capitalize">
                                <th className="px-4 py-2.5">Customer</th>
                                <th className="px-4 py-2.5">Contact Info</th>
                                <th className="px-4 py-2.5">Account Created</th>
                                <th className="px-4 py-2.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                            {customers.data.length > 0 ? (
                                customers.data.map((customer) => (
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
                                                <a href={`mailto:${customer.email}`} className="hover:underline hover:text-primary">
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
                                            <ViewButton href={route('admin.customers.show', customer.id)} />
                                            <EditButton href={route('admin.customers.show', customer.id)} />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-4 py-8 text-center text-slate-400">
                                        No customer accounts match your search parameters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination meta={customers} label="customers" />
            </div>
        </div>
    );
};

Customers.layout = (page) => <AdminLayout children={page} noCard={true} />;

export default Customers;

