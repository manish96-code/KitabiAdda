import React, { useState } from 'react';
import { router, Link, Head } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import { 
    Check, 
    X, 
    Search, 
    Eye, 
    Bike,
    Truck,
    Navigation,
    ShieldAlert
} from 'lucide-react';
import toast from 'react-hot-toast';

const Riders = ({ riders = [] }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('All');

    // --- Stats calculations ---
    const totalCount = riders.length;
    const pendingCount = riders.filter(r => r.status === 'pending').length;
    const approvedCount = riders.filter(r => r.status === 'approved').length;
    const suspendedCount = riders.filter(r => r.status === 'suspended').length;

    // --- Action handler to trigger status updates ---
    const handleStatusUpdate = (id, newStatus) => {
        router.post(route('admin.riders.status', id), { status: newStatus }, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`Rider status updated to ${newStatus.toUpperCase()}`);
            },
            onError: (errors) => {
                toast.error(errors?.status || 'Failed to update status.');
            }
        });
    };

    // --- Filter logic ---
    const filteredRiders = riders.filter(rider => {
        if (activeTab === 'Pending' && rider.status !== 'pending') return false;
        if (activeTab === 'Approved' && rider.status !== 'approved') return false;
        if (activeTab === 'Suspended' && rider.status !== 'suspended') return false;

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
        <div className="space-y-6 animate-fade-in">
            <Head title="Riders Management - Admin" />

            {/* ─── TITLE SECTION ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                        Rider Registrations
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Manage, verify and audit delivery partner profiles, drivers licenses and Aadhaar information.
                    </p>
                </div>
            </div>

            {/* ─── QUICK METRICS GRID ─── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Riders</span>
                    <h3 className="text-xl font-bold text-slate-800 mt-1">{totalCount} Partners</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">Pending Audit</span>
                    <h3 className="text-xl font-bold text-amber-600 mt-1">{pendingCount} Partners</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Approved Active</span>
                    <h3 className="text-xl font-bold text-emerald-600 mt-1">{approvedCount} Partners</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">Suspended</span>
                    <h3 className="text-xl font-bold text-rose-600 mt-1">{suspendedCount} Partners</h3>
                </div>
            </div>

            {/* ─── FILTER CONTROL BAR ─── */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 max-w-max">
                    {['All', 'Pending', 'Approved', 'Suspended'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all ${
                                activeTab === tab 
                                    ? 'bg-white text-indigo-600 shadow-xs' 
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

                <div className="relative max-w-xs w-full">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Search className="h-4 w-4" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search name, DL, vehicle number, mobile..."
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
                                <th className="px-6 py-4">Rider Details</th>
                                <th className="px-6 py-4">Contact Info</th>
                                <th className="px-6 py-4">Vehicle Details</th>
                                <th className="px-6 py-4">Driving License</th>
                                <th className="px-6 py-4">Verification Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                            {filteredRiders.length > 0 ? (
                                filteredRiders.map((rider) => (
                                    <tr key={rider.id} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="px-6 py-4">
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
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-semibold text-slate-700">
                                                    {rider.user?.email || 'N/A'}
                                                </p>
                                                <span className="text-[10px] text-slate-400 mt-0.5 block">
                                                    {rider.user?.mobile || 'N/A'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-semibold text-slate-700 capitalize">
                                                    {rider.vehicle_type || 'N/A'}
                                                </p>
                                                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block uppercase">
                                                    {rider.vehicle_number || 'N/A'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-[11px] font-bold text-slate-600 uppercase">
                                            {rider.driving_license_no || '—'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                                rider.status === 'approved' 
                                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                                    : rider.status === 'suspended'
                                                    ? 'bg-rose-50 text-rose-700 border border-rose-100'
                                                    : 'bg-amber-50 text-amber-700 border border-amber-100'
                                            }`}>
                                                {rider.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-1 whitespace-nowrap">
                                            <Link
                                                href={route('admin.riders.show', rider.id)}
                                                className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-colors cursor-pointer"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                View Details
                                            </Link>
                                            {rider.status === 'pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleStatusUpdate(rider.id, 'approved')}
                                                        className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 transition-colors cursor-pointer"
                                                        title="Verify & Approve"
                                                    >
                                                        <Check className="h-3.5 w-3.5" />
                                                        <span>Approve</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(rider.id, 'suspended')}
                                                        className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-md border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-colors cursor-pointer"
                                                        title="Suspend Rider"
                                                    >
                                                        <X className="h-3.5 w-3.5" />
                                                        <span>Suspend</span>
                                                    </button>
                                                </>
                                            )}
                                            {rider.status !== 'pending' && (
                                                <button
                                                    onClick={() => handleStatusUpdate(rider.id, 'pending')}
                                                    className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-md border border-slate-200 bg-slate-50 text-[10px] font-semibold text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
                                                >
                                                    Reset Audit
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-400">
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

Riders.layout = AdminLayout;

export default Riders;
