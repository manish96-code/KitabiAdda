import React from 'react';
import { Head, Link } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import {
    Store,
    Edit3,
    User,
    Mail,
    Phone,
    MapPin,
    Building2,
    Hash,
    FileText,
    CreditCard,
    Landmark,
    ShieldCheck,
    Clock,
    AlertTriangle,
    Ban,
} from 'lucide-react';

export default function Profile({ seller, user, bookCount = 0 }) {

    const getStatusConfig = (status) => {
        const configs = {
            approved: {
                label: 'Verified & Approved',
                icon: ShieldCheck,
                classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200/50',
                dotClass: 'bg-emerald-500',
            },
            pending: {
                label: 'Pending Verification',
                icon: Clock,
                classes: 'bg-amber-50 text-amber-700 border border-amber-200/50',
                dotClass: 'bg-amber-500',
            },
            suspended: {
                label: 'Account Suspended',
                icon: Ban,
                classes: 'bg-rose-50 text-rose-700 border border-rose-200/50',
                dotClass: 'bg-rose-500',
            },
        };
        return configs[status] || configs.pending;
    };

    const statusConfig = getStatusConfig(seller?.status);
    const StatusIcon = statusConfig.icon;

    // Info row helper
    const InfoRow = ({ icon: Icon, label, value, mono = false, capitalize = false, uppercase = false }) => (
        <div className="flex items-start gap-3 p-3.5 bg-slate-50/50 rounded-xl border border-slate-100/40">
            <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shadow-sm shrink-0 mt-0.5">
                <Icon className="h-4 w-4 text-primary/80" />
            </div>
            <div className="min-w-0">
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">{label}</span>
                <span className={`text-xs font-semibold text-slate-700 break-words ${mono ? 'font-mono' : ''} ${capitalize ? 'capitalize' : ''} ${uppercase ? 'uppercase' : ''}`}>
                    {value || '—'}
                </span>
            </div>
        </div>
    );

    return (
        <div className="space-y-6 animate-fade-in max-w-5xl mx-auto pb-12">
            <Head title="Shop Profile - KitabiAdda" />

            {/* ─── HEADER ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                    <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                        <Store className="h-5 w-5 text-primary" />
                        Shop Profile
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                        View and manage your shop information, contact details, and bank settings.
                    </p>
                </div>
                <Link
                    href={route('seller.profile.edit')}
                    className="inline-flex h-9 px-4 items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                >
                    <Edit3 className="h-4 w-4" />
                    <span>Edit Profile</span>
                </Link>
            </div>

            {/* ─── TOP OVERVIEW CARD ─── */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        {/* Avatar */}
                        <div className="relative h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-white flex items-center justify-center font-extrabold text-xl shadow-lg shadow-primary/15 shrink-0">
                            {seller?.shop_name ? seller.shop_name.substring(0, 2).toUpperCase() : 'SP'}
                            <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-white flex items-center justify-center"
                                  style={{ backgroundColor: statusConfig.dotClass === 'bg-emerald-500' ? '#10b981' : statusConfig.dotClass === 'bg-amber-500' ? '#f59e0b' : '#ef4444' }}>
                            </span>
                        </div>
                        <div>
                            <h1 className="text-xl font-extrabold text-slate-800 tracking-tight capitalize">
                                {seller?.shop_name || 'My Shop'}
                            </h1>
                            <p className="text-sm text-slate-400 font-medium mt-0.5 capitalize">
                                {user?.name || 'Seller'}
                            </p>
                            <div className="mt-2">
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusConfig.classes}`}>
                                    <StatusIcon className="h-3 w-3" />
                                    {statusConfig.label}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Quick stats */}
                    <div className="flex gap-4">
                        <div className="bg-slate-50 border border-slate-100/80 rounded-2xl p-4 min-w-[120px] text-center">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                                Total Books
                            </span>
                            <span className="text-2xl font-extrabold text-slate-800 block mt-0.5">
                                {bookCount}
                            </span>
                        </div>
                        <div className="bg-slate-50 border border-slate-100/80 rounded-2xl p-4 min-w-[120px] text-center">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                                Member Since
                            </span>
                            <span className="text-sm font-bold text-slate-700 block mt-1.5">
                                {seller?.created_at ? new Date(seller.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── DETAILS GRID ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* ─── PERSONAL / CONTACT INFO ─── */}
                <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-5">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <User className="h-4 w-4 text-primary" />
                        Personal & Contact Details
                    </h3>

                    <div className="grid grid-cols-1 gap-3">
                        <InfoRow icon={User} label="Full Name" value={user?.name} capitalize />
                        <InfoRow icon={Mail} label="Email Address" value={user?.email} />
                        <InfoRow icon={Phone} label="Mobile Number" value={user?.mobile ? `+91 ${user.mobile}` : null} />
                    </div>
                </div>

                {/* ─── SHOP & ADDRESS ─── */}
                <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-5">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Store className="h-4 w-4 text-primary" />
                        Shop & Address
                    </h3>

                    <div className="grid grid-cols-1 gap-3">
                        <InfoRow icon={Building2} label="Shop Name" value={seller?.shop_name} capitalize />
                        <InfoRow icon={MapPin} label="Full Address" value={seller?.address} capitalize />
                        <div className="grid grid-cols-2 gap-3">
                            <InfoRow icon={MapPin} label="City" value={seller?.city} capitalize />
                            <InfoRow icon={MapPin} label="State" value={seller?.state} capitalize />
                        </div>
                        <InfoRow icon={Hash} label="Pincode" value={seller?.pincode} mono />
                    </div>
                </div>

                {/* ─── GST DETAILS ─── */}
                <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-5">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <FileText className="h-4 w-4 text-primary" />
                        GST Verification
                    </h3>

                    <div className="grid grid-cols-1 gap-3">
                        <InfoRow icon={Hash} label="GST Number" value={seller?.gst_number} mono />
                        <div className="flex items-start gap-3 p-3.5 bg-slate-50/50 rounded-xl border border-slate-100/40">
                            <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shadow-sm shrink-0 mt-0.5">
                                <FileText className="h-4 w-4 text-primary/80" />
                            </div>
                            <div className="min-w-0">
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">GST Certificate</span>
                                {seller?.gst_photo ? (
                                    <a
                                        href={`/storage/${seller.gst_photo}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs font-semibold text-primary hover:underline"
                                    >
                                        View Uploaded Document →
                                    </a>
                                ) : (
                                    <span className="text-xs font-semibold text-slate-400">Not uploaded</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ─── BANK DETAILS ─── */}
                <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-5">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Landmark className="h-4 w-4 text-primary" />
                        Bank & Payout Details
                    </h3>

                    {seller?.bank_name || seller?.bank_account ? (
                        <div className="grid grid-cols-1 gap-3">
                            <InfoRow icon={Landmark} label="Bank Name" value={seller?.bank_name} capitalize />
                            <InfoRow icon={User} label="Account Holder" value={seller?.account_holder_name} capitalize />
                            <InfoRow icon={CreditCard} label="Account Number" value={seller?.bank_account} mono />
                            <InfoRow icon={Hash} label="IFSC Code" value={seller?.ifsc_code} mono uppercase />
                        </div>
                    ) : (
                        <div className="flex items-center gap-3 p-4 bg-amber-50/50 rounded-xl border border-amber-200/30">
                            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                            <div>
                                <p className="text-xs font-bold text-amber-700">Bank details not added yet</p>
                                <p className="text-[10px] text-amber-600 mt-0.5">
                                    Add your bank details to receive payouts from book sales.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

Profile.layout = SellerLayout;
