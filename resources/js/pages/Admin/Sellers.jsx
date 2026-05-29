import React, { useState } from 'react';
import { router, Link } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import { 
    Users, 
    Check, 
    X, 
    Search, 
    Filter, 
    Eye, 
    Phone, 
    Mail, 
    MapPin, 
    Building, 
    FileText,
    Calendar,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import toast from 'react-hot-toast';

const Sellers = ({ sellers = [] }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('All');
    const [expandedSeller, setExpandedSeller] = useState(null);

    // --- Stats calculations ---
    const totalCount = sellers.length;
    const pendingCount = sellers.filter(s => s.status === 'pending').length;
    const approvedCount = sellers.filter(s => s.status === 'approved').length;
    const rejectedCount = sellers.filter(s => s.status === 'rejected').length;

    // --- Action handler to trigger status updates ---
    const handleStatusUpdate = (id, newStatus) => {
        router.post(route('admin.sellers.status', id), { status: newStatus }, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`Seller status updated to ${newStatus.toUpperCase()}`);
            },
            onError: (errors) => {
                toast.error(errors?.status || 'Failed to update status.');
            }
        });
    };

    // --- Filter logic ---
    const filteredSellers = sellers.filter(seller => {
        // Tab filtering
        if (activeTab === 'Pending' && seller.status !== 'pending') return false;
        if (activeTab === 'Approved' && seller.status !== 'approved') return false;
        if (activeTab === 'Rejected' && seller.status !== 'rejected') return false;

        // Search query filtering
        const term = searchQuery.toLowerCase();
        return (
            seller.shop_name?.toLowerCase().includes(term) ||
            seller.gst_number?.toLowerCase().includes(term) ||
            seller.user?.name?.toLowerCase().includes(term) ||
            seller.user?.email?.toLowerCase().includes(term) ||
            seller.user?.mobile?.includes(term)
        );
    });

    const toggleExpand = (id) => {
        setExpandedSeller(expandedSeller === id ? null : id);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* ─── TITLE SECTION ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                        Seller Registrations
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Manage and review independent bookstore seller registrations and GST documents.
                    </p>
                </div>
            </div>

            {/* ─── QUICK METRICS GRID ─── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Registers</span>
                    <h3 className="text-xl font-bold text-slate-800 mt-1">{totalCount} Stores</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">Pending Audit</span>
                    <h3 className="text-xl font-bold text-amber-600 mt-1">{pendingCount} Stores</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Approved Active</span>
                    <h3 className="text-xl font-bold text-emerald-600 mt-1">{approvedCount} Stores</h3>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">Rejected</span>
                    <h3 className="text-xl font-bold text-rose-600 mt-1">{rejectedCount} Stores</h3>
                </div>
            </div>

            {/* ─── FILTER CONTROL BAR ─── */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-4">
                {/* Active Tabs */}
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 max-w-max">
                    {['All', 'Pending', 'Approved', 'Rejected'].map((tab) => (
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

                {/* Search Bar */}
                <div className="relative max-w-xs w-full">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Search className="h-4 w-4" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search by shop name, representative, GST..."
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
                                <th className="px-6 py-4">Shop details</th>
                                <th className="px-6 py-4">Representative</th>
                                <th className="px-6 py-4">GST Number</th>
                                <th className="px-6 py-4">Verification Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                            {filteredSellers.length > 0 ? (
                                filteredSellers.map((seller) => {
                                    const isExpanded = expandedSeller === seller.id;
                                    return (
                                        <React.Fragment key={seller.id}>
                                            <tr className={`hover:bg-slate-50/40 transition-colors ${isExpanded ? 'bg-indigo-50/10' : ''}`}>
                                                <td className="px-6 py-4">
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
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <p className="font-semibold text-slate-700">
                                                            {seller.user?.name || 'Unknown'}
                                                        </p>
                                                        <span className="text-[10px] text-slate-400 mt-0.5 block">
                                                            {seller.user?.email || 'N/A'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-mono text-[11px] font-bold text-slate-600">
                                                    {seller.gst_number}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                                        seller.status === 'approved' 
                                                            ? 'bg-emerald-50 text-emerald-700' 
                                                            : seller.status === 'rejected'
                                                            ? 'bg-rose-50 text-rose-700'
                                                            : 'bg-amber-50 text-amber-700'
                                                    }`}>
                                                        {seller.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right space-x-1 whitespace-nowrap">
                                                    <Link
                                                        href={route('admin.sellers.show', seller.id)}
                                                        className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-colors cursor-pointer"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                        View
                                                    </Link>
                                                    <button
                                                        onClick={() => toggleExpand(seller.id)}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
                                                        title="View full documents"
                                                    >
                                                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                                    </button>
                                                    {seller.status === 'pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleStatusUpdate(seller.id, 'approved')}
                                                                className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 transition-colors cursor-pointer"
                                                                title="Verify & Approve"
                                                            >
                                                                <Check className="h-3.5 w-3.5" />
                                                                <span>Approve</span>
                                                            </button>
                                                            <button
                                                                onClick={() => handleStatusUpdate(seller.id, 'rejected')}
                                                                className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-md border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-colors cursor-pointer"
                                                                title="Reject Request"
                                                            >
                                                                <X className="h-3.5 w-3.5" />
                                                                <span>Reject</span>
                                                            </button>
                                                        </>
                                                    )}
                                                    {seller.status !== 'pending' && (
                                                        <button
                                                            onClick={() => handleStatusUpdate(seller.id, 'pending')}
                                                            className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-md border border-slate-200 bg-slate-50 text-[10px] font-semibold text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
                                                        >
                                                            Reset Audit
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>

                                            {/* ─── EXPANDABLE DETAILS ROW ─── */}
                                            {isExpanded && (
                                                <tr>
                                                    <td colSpan="5" className="bg-slate-50/50 px-8 py-6 border-b border-slate-100">
                                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                                            {/* Contact details card */}
                                                            <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
                                                                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                                                    Contact & Representative
                                                                </h4>
                                                                <div className="space-y-2.5 text-xs text-slate-600">
                                                                    <div className="flex items-center gap-2">
                                                                        <Users className="h-3.5 w-3.5 text-indigo-500" />
                                                                        <span>{seller.user?.name}</span>
                                                                    </div>
                                                                    <div className="flex items-center gap-2">
                                                                        <Mail className="h-3.5 w-3.5 text-indigo-500" />
                                                                        <a href={`mailto:${seller.user?.email}`} className="hover:underline text-indigo-600">
                                                                            {seller.user?.email}
                                                                        </a>
                                                                    </div>
                                                                    <div className="flex items-center gap-2">
                                                                        <Phone className="h-3.5 w-3.5 text-indigo-500" />
                                                                        <a href={`tel:${seller.user?.mobile}`} className="hover:underline">
                                                                            {seller.user?.mobile}
                                                                        </a>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Address details card */}
                                                            <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
                                                                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                                                    Registered Bookstore Address
                                                                </h4>
                                                                <div className="space-y-2 text-xs text-slate-600">
                                                                    <div className="flex gap-2">
                                                                        <MapPin className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" />
                                                                        <div>
                                                                            <p>{seller.address}</p>
                                                                            <p className="mt-1 font-semibold text-slate-700">
                                                                                {seller.city}, {seller.state} - {seller.pincode}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Document proof card */}
                                                            <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
                                                                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                                                    GSTIN verification Document
                                                                </h4>
                                                                <div className="space-y-3 text-xs text-slate-600">
                                                                    <div className="flex items-center gap-2">
                                                                        <FileText className="h-4 w-4 text-rose-500" />
                                                                        <span className="font-semibold">{seller.gst_number}</span>
                                                                    </div>
                                                                    {seller.gst_photo ? (
                                                                        <a 
                                                                            href={`/storage/${seller.gst_photo}`}
                                                                            target="_blank"
                                                                            rel="noreferrer"
                                                                            className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                                                                        >
                                                                            View Uploaded Document Link
                                                                        </a>
                                                                    ) : (
                                                                        <span className="text-[10px] text-slate-400">
                                                                            No proof document uploaded
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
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

Sellers.layout = AdminLayout;

export default Sellers;
