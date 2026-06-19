import React, { useState } from 'react';
import { router, Link, Head } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import Searchbar from '@/components/Searchbar';
import PageHeader from '@/components/PageHeader';
import ViewButton from '@/components/ViewButton';
import EditButton from '@/components/EditButton';
import { Bike } from 'lucide-react';
import toast from 'react-hot-toast';

const Riders = ({ riders = [] }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('All');

    // --- Stats calculations ---
    const totalCount = riders.length;
    const pendingCount = riders.filter(r => r.status === 'pending').length;
    const approvedCount = riders.filter(r => r.status === 'approved' && r.user?.account_status !== 'suspended').length;
    const rejectedCount = riders.filter(r => r.status === 'rejected').length;
    const suspendedCount = riders.filter(r => r.user?.account_status === 'suspended').length;


    // --- Filter logic ---
    const filteredRiders = riders.filter(rider => {
        if (activeTab === 'Pending' && rider.status !== 'pending') return false;
        if (activeTab === 'Approved' && (rider.status !== 'approved' || rider.user?.account_status === 'suspended')) return false;
        if (activeTab === 'Rejected' && rider.status !== 'rejected') return false;
        if (activeTab === 'Suspended' && rider.user?.account_status !== 'suspended') return false;

        const term = searchQuery.toLowerCase();
        return (
            rider.vehicle_type?.toLowerCase().includes(term) ||
            rider.vehicle_number?.toLowerCase().includes(term) ||
            rider.driving_license_no?.toLowerCase().includes(term) ||
            rider.user?.name?.toLowerCase().includes(term) ||
            rider.user?.email?.toLowerCase().includes(term) ||
            rider.user?.mobile?.includes(term)
        );
    });

    return (
        <div className="space-y-4 animate-fade-in">
            <Head title="Riders Management - Admin" />

            {/* ─── TITLE SECTION ─── */}
            <PageHeader
                title="Rider Registrations"
                subtitle="Manage, verify and audit delivery partner profiles, drivers licenses and Aadhaar information."
            />

            {/* ─── QUICK METRICS GRID ─── */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-slate-400 capitalize tracking-wider">Total Riders</span>
                    <h3 className="text-lg font-bold text-slate-800 mt-1">{totalCount} Partners</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-amber-500 capitalize tracking-wider">Pending Audit</span>
                    <h3 className="text-lg font-bold text-amber-600 mt-1">{pendingCount} Partners</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-emerald-500 capitalize tracking-wider">Approved Active</span>
                    <h3 className="text-lg font-bold text-emerald-600 mt-1">{approvedCount} Partners</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-rose-500 capitalize tracking-wider">Rejected</span>
                    <h3 className="text-lg font-bold text-rose-600 mt-1">{rejectedCount} Partners</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <span className="text-[10px] font-bold text-red-500 capitalize tracking-wider">Suspended</span>
                    <h3 className="text-lg font-bold text-red-600 mt-1">{suspendedCount} Partners</h3>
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
                    placeholder="Search name, DL, vehicle number, mobile..."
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
                                <th className="px-4 py-2.5">Rider Details</th>
                                <th className="px-4 py-2.5">Contact Info</th>
                                <th className="px-4 py-2.5">Vehicle Details</th>
                                <th className="px-4 py-2.5">Driving License</th>
                                <th className="px-4 py-2.5">Verification Status</th>
                                <th className="px-4 py-2.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                            {filteredRiders.length > 0 ? (
                                filteredRiders.map((rider) => (
                                    <tr key={rider.id} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="px-4 py-2.5">
                                            <div className="flex items-center gap-3">
                                                <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
                                                    <Bike className="h-4.5 w-4.5" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 text-sm leading-none capitalize">
                                                        {rider.user?.name || 'Unknown Rider'}
                                                    </p>
                                                    <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                                                        {rider.city ? `${rider.city}, ${rider.state}` : 'Location pending'}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <div>
                                                <p className="font-semibold text-slate-700">
                                                    {rider.user?.email || 'N/A'}
                                                </p>
                                                <span className="text-[10px] text-slate-400 mt-0.5 block">
                                                    {rider.user?.mobile || 'N/A'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <div>
                                                <p className="font-semibold text-slate-700 capitalize">
                                                    {rider.vehicle_type || 'N/A'}
                                                </p>
                                                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block capitalize">
                                                    {rider.vehicle_number || 'N/A'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5 font-mono text-[11px] font-bold text-slate-600 capitalize">
                                            {rider.driving_license_no || '—'}
                                        </td>
                                         <td className="px-4 py-2.5">
                                             {rider.user?.account_status === 'suspended' ? (
                                                 <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize tracking-wider bg-rose-50 text-rose-700 border border-rose-200/50">
                                                     suspended
                                                 </span>
                                             ) : (
                                                 <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize tracking-wider ${
                                                     rider.status === 'approved' 
                                                         ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' 
                                                         : rider.status === 'rejected'
                                                         ? 'bg-rose-50 text-rose-700 border border-rose-200/50'
                                                         : 'bg-amber-50 text-amber-700 border border-amber-200/50'
                                                 }`}>
                                                     {rider.status}
                                                 </span>
                                             )}
                                         </td>
                                        <td className="px-4 py-2.5 text-right space-x-1 whitespace-nowrap">
                                            <ViewButton href={route('admin.riders.show', rider.id)} />
                                            <EditButton href={route('admin.riders.show', rider.id)} />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-4 py-8 text-center text-slate-400">
                                        No rider registration requests match these parameters.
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

Riders.layout = (page) => <AdminLayout children={page} noCard={true} />;

export default Riders;

