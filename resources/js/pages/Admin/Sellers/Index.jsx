import React, { useState } from 'react';
import { router, Link } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import Searchbar from '@/components/Searchbar';
import PageHeader from '@/components/PageHeader';
import ViewButton from '@/components/ViewButton';
import EditButton from '@/components/EditButton';
import { Building } from 'lucide-react';
import toast from 'react-hot-toast';

const Sellers = ({ sellers = [] }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('All');

    // --- Stats calculations ---
    const totalCount = sellers.length;
    const pendingCount = sellers.filter(s => s.status === 'pending').length;
    const approvedCount = sellers.filter(s => s.status === 'approved' && s.user?.account_status !== 'suspended').length;
    const rejectedCount = sellers.filter(s => s.status === 'rejected').length;
    const suspendedCount = sellers.filter(s => s.user?.account_status === 'suspended').length;


    // --- Filter logic ---
    const filteredSellers = sellers.filter(seller => {
        if (activeTab === 'Pending' && seller.status !== 'pending') return false;
        if (activeTab === 'Approved' && (seller.status !== 'approved' || seller.user?.account_status === 'suspended')) return false;
        if (activeTab === 'Rejected' && seller.status !== 'rejected') return false;
        if (activeTab === 'Suspended' && seller.user?.account_status !== 'suspended') return false;

        const term = searchQuery.trim().toLowerCase();
        if (!term) return true;

        const shopName = seller.shop_name ? String(seller.shop_name).toLowerCase() : '';
        const gstNumber = seller.gst_number ? String(seller.gst_number).toLowerCase() : '';
        const userName = seller.user?.name ? String(seller.user.name).toLowerCase() : '';
        const userEmail = seller.user?.email ? String(seller.user.email).toLowerCase() : '';
        const userMobile = seller.user?.mobile ? String(seller.user.mobile).toLowerCase() : '';
        const city = seller.city ? String(seller.city).toLowerCase() : '';
        const state = seller.state ? String(seller.state).toLowerCase() : '';

        return (
            shopName.includes(term) ||
            gstNumber.includes(term) ||
            userName.includes(term) ||
            userEmail.includes(term) ||
            userMobile.includes(term) ||
            city.includes(term) ||
            state.includes(term)
        );
    });

    return (
        <div className="space-y-4 animate-fade-in">
            {/* ─── TITLE SECTION ─── */}
            <PageHeader
                title="Seller Registrations"
                subtitle="Manage and review independent bookstore seller registrations and GST documents."
            />

            {/* ─── QUICK METRICS GRID ─── */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-slate-400 capitalize tracking-wider">Total Registers</span>
                    <h3 className="text-lg font-bold text-slate-800 mt-1">{totalCount} Stores</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-amber-500 capitalize tracking-wider">Pending Audit</span>
                    <h3 className="text-lg font-bold text-amber-600 mt-1">{pendingCount} Stores</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-emerald-500 capitalize tracking-wider">Approved Active</span>
                    <h3 className="text-lg font-bold text-emerald-600 mt-1">{approvedCount} Stores</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-rose-500 capitalize tracking-wider">Rejected</span>
                    <h3 className="text-lg font-bold text-rose-600 mt-1">{rejectedCount} Stores</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-red-500 capitalize tracking-wider">Suspended</span>
                    <h3 className="text-lg font-bold text-red-600 mt-1">{suspendedCount} Stores</h3>
                </div>
            </div>

            {/* ─── FILTER CONTROL BAR ─── */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-200 pb-3">
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 max-w-max">
                    {['All', 'Pending', 'Approved', 'Rejected', 'Suspended'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all ${
                                activeTab === tab 
                                    ? 'bg-white text-primary' 
                                    : 'text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            {tab} {tab === 'Pending' && pendingCount > 0 && (
                                <span className="ml-1 bg-amber-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                                    {pendingCount}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                <Searchbar
                    placeholder="Search by shop name, representative, email, GST..."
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
                                <th className="px-4 py-2.5">Shop details</th>
                                <th className="px-4 py-2.5">Representative</th>
                                <th className="px-4 py-2.5">GST Number</th>
                                <th className="px-4 py-2.5">Verification Status</th>
                                <th className="px-4 py-2.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                            {filteredSellers.length > 0 ? (
                                filteredSellers.map((seller) => (
                                    <tr key={seller.id} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="px-4 py-2.5">
                                            <div className="flex items-center gap-3">
                                                <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                                                    <Building className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 text-sm leading-none">
                                                        {seller.shop_name}
                                                    </p>
                                                    <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                                                        {seller.city}, {seller.state}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <div>
                                                <p className="font-semibold text-slate-700">
                                                    {seller.user?.name || 'Unknown'}
                                                </p>
                                                <span className="text-[10px] text-slate-400 mt-0.5 block">
                                                    {seller.user?.email || 'N/A'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5 font-mono text-[11px] font-bold text-slate-600">
                                            {seller.gst_number}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            {seller.user?.account_status === 'suspended' ? (
                                                <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize tracking-wider bg-rose-50 text-rose-700 border border-rose-200/50">
                                                    suspended
                                                </span>
                                            ) : (
                                                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize tracking-wider ${
                                                    seller.status === 'approved' 
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' 
                                                        : seller.status === 'rejected'
                                                        ? 'bg-rose-50 text-rose-700 border border-rose-200/50'
                                                        : 'bg-amber-50 text-amber-700 border border-amber-200/50'
                                                }`}>
                                                    {seller.status}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2.5 space-x-1 text-right whitespace-nowrap">
                                            <ViewButton href={route('admin.sellers.show', seller.id)} />
                                            <EditButton href={route('admin.sellers.show', seller.id)} />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-4 py-8 text-center text-slate-400">
                                        No seller registration requests match these parameters.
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

Sellers.layout = (page) => <AdminLayout children={page} noCard={true} />;

export default Sellers;

