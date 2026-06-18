import React, { useState } from 'react';
import { useForm, router } from '@inertiajs/react';
import {
    Save, Loader2, User, Store, Landmark, MapPin, Mail, Phone,
    Building2, Hash, FileText, CreditCard, ShieldCheck, Clock, Ban, AlertTriangle, Check, Lock
} from 'lucide-react';
import usePincodeAutofill from '@/hooks/usePincodeAutofill';
import useIfscAutofill from '@/hooks/useIfscAutofill';
import toast from 'react-hot-toast';
import ActionButton from '@/components/ActionButton';

export default function SellerProfile({
    seller,
    user,
    profileUpdateUrl,
    bookCount = 0,
    isAdmin = false,
}) {
    /* Status config */
    const getStatusConfig = (status, userAccountStatus) => {
        const configs = {
            approved: {
                label: 'Verified & Approved',
                icon: ShieldCheck,
                classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200/50',
                dotColor: '#10b981',
            },
            pending: {
                label: 'Pending Verification',
                icon: Clock,
                classes: 'bg-amber-50 text-amber-700 border border-amber-200/50',
                dotColor: '#f59e0b',
            },
            suspended: {
                label: 'Account Suspended',
                icon: Ban,
                classes: 'bg-rose-50 text-rose-700 border border-rose-200/50',
                dotColor: '#ef4444',
            },
            rejected: {
                label: 'Registration Rejected',
                icon: Ban,
                classes: 'bg-rose-50 text-rose-700 border border-rose-200/50',
                dotColor: '#ef4444',
            },
        };
        if (userAccountStatus === 'suspended') {
            return configs.suspended;
        }
        return configs[status] || configs.pending;
    };

    const statusConfig = getStatusConfig(seller?.status, user?.account_status);
    const StatusIcon = statusConfig.icon;

    /* Profile edit form */
    const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
        name: user?.name || '',
        email: user?.email || '',
        mobile: user?.mobile || '',
        shop_name: seller?.shop_name || '',
        address: seller?.address || '',
        city: seller?.city || '',
        state: seller?.state || '',
        pincode: seller?.pincode || '',
        bank_name: seller?.bank_name || '',
        account_holder_name: seller?.account_holder_name || '',
        bank_account: seller?.bank_account || '',
        ifsc_code: seller?.ifsc_code || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(profileUpdateUrl);
    };

    // Auto-fill city/state based on pincode
    usePincodeAutofill({
        pincode: data.pincode,
        initialPincode: seller?.pincode,
        city: data.city,
        state: data.state,
        setData,
        setError,
        clearErrors
    });

    // Auto-fill bank name based on IFSC
    useIfscAutofill({
        ifsc: data.ifsc_code,
        initialIfsc: seller?.ifsc_code,
        bankName: data.bank_name,
        setData
    });

    const [statusUpdating, setStatusUpdating] = useState(null);

    const handleStatusUpdate = (newStatus) => {
        router.post(route('admin.sellers.status', seller.id), { status: newStatus }, {
            preserveScroll: true,
            onStart: () => setStatusUpdating(newStatus),
            onFinish: () => setStatusUpdating(null),
        });
    };

    /* Input class helper */
    const inputClass = (field, extra = '') =>
        `w-full rounded-lg border ${errors[field] ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none ${extra}`;

    return (
        <div className="space-y-6">

            {/* TOP OVERVIEW CARD */}
            <div className="bg-white rounded-lg border border-slate-100 p-6 sm:p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        {/* Avatar */}
                        <div className="relative h-16 w-16 rounded-lg bg-gradient-to-br from-primary to-primary/80 text-white flex items-center justify-center font-extrabold text-xl shadow-lg shadow-primary/15 shrink-0">
                            {seller?.shop_name ? seller.shop_name.substring(0, 2).toUpperCase() : 'SP'}
                            <span
                                className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-white"
                                style={{ backgroundColor: statusConfig.dotColor }}
                            />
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
                        <div className="bg-slate-50 border border-slate-100/80 rounded-lg p-4 min-w-[120px] text-center">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                                Total Books
                            </span>
                            <span className="text-2xl font-extrabold text-slate-800 block mt-0.5">
                                {bookCount}
                            </span>
                        </div>
                        <div className="bg-slate-50 border border-slate-100/80 rounded-lg p-4 min-w-[120px] text-center">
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

            {/* EDIT FORM */}
            <form onSubmit={handleSubmit} className="space-y-6">

                {/* PERSONAL DETAILS SECTION */}
                <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <User className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Personal Details</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Account information.</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Name */}
                            <div>
                                <label htmlFor="sp-name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Full Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="sp-name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. Ramesh Kumar"
                                    className={inputClass('name', 'capitalize')}
                                />
                                {errors.name && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.name}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <label htmlFor="sp-email" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Email Address <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="sp-email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="e.g. ramesh@email.com"
                                    className={inputClass('email')}
                                />
                                {errors.email && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.email}</p>
                                )}
                            </div>
                        </div>

                        {/* Mobile */}
                        <div className="max-w-xs">
                            <label htmlFor="sp-mobile" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Mobile Number <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="sp-mobile"
                                type="text"
                                maxLength={10}
                                value={data.mobile}
                                onChange={(e) => setData('mobile', e.target.value)}
                                placeholder="e.g. 9876543210"
                                className={inputClass('mobile')}
                            />
                            {errors.mobile && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.mobile}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* SHOP & ADDRESS SECTION */}
                <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <Store className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Shop & Address</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Bookstore details and address.</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 space-y-4">
                        {/* Shop Name */}
                        <div>
                            <label htmlFor="sp-shop_name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Shop Name <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="sp-shop_name"
                                type="text"
                                value={data.shop_name}
                                onChange={(e) => setData('shop_name', e.target.value)}
                                placeholder="e.g. Sharma Book Depot"
                                className={inputClass('shop_name', 'capitalize')}
                            />
                            {errors.shop_name && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.shop_name}</p>
                            )}
                        </div>

                        {/* Address */}
                        <div>
                            <label htmlFor="sp-address" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Full Address <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="sp-address"
                                type="text"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                placeholder="e.g. 123, Main Market, Near Bus Stand"
                                className={inputClass('address', 'capitalize')}
                            />
                            {errors.address && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.address}</p>
                            )}
                        </div>

                        {/* City, State, Pincode Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {/* Pincode */}
                            <div>
                                <label htmlFor="sp-pincode" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Pincode <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="sp-pincode"
                                    type="text"
                                    maxLength={6}
                                    value={data.pincode}
                                    onChange={(e) => setData('pincode', e.target.value)}
                                    placeholder="e.g. 302001"
                                    className={inputClass('pincode', 'font-mono')}
                                />
                                {errors.pincode && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.pincode}</p>
                                )}
                            </div>

                            {/* City */}
                            <div>
                                <label htmlFor="sp-city" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    City <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="sp-city"
                                    type="text"
                                    value={data.city}
                                    onChange={(e) => setData('city', e.target.value)}
                                    placeholder="e.g. Jaipur"
                                    className={inputClass('city', 'capitalize')}
                                />
                                {errors.city && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.city}</p>
                                )}
                            </div>

                            {/* State */}
                            <div>
                                <label htmlFor="sp-state" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    State <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="sp-state"
                                    type="text"
                                    value={data.state}
                                    onChange={(e) => setData('state', e.target.value)}
                                    placeholder="e.g. Rajasthan"
                                    className={inputClass('state', 'capitalize')}
                                />
                                {errors.state && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.state}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* BANK DETAILS SECTION */}
                <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <Landmark className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Bank & Payout Details</h3>
                                <p className="text-xs text-slate-400 mt-0.5">For receiving payouts from book sales.</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Bank Name */}
                            <div>
                                <label htmlFor="sp-bank_name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Bank Name
                                </label>
                                <input
                                    id="sp-bank_name"
                                    type="text"
                                    value={data.bank_name}
                                    onChange={(e) => setData('bank_name', e.target.value)}
                                    placeholder="e.g. State Bank of India"
                                    className={inputClass('bank_name', 'capitalize')}
                                />
                                {errors.bank_name && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.bank_name}</p>
                                )}
                            </div>

                            {/* Account Holder Name */}
                            <div>
                                <label htmlFor="sp-account_holder" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Account Holder Name
                                </label>
                                <input
                                    id="sp-account_holder"
                                    type="text"
                                    value={data.account_holder_name}
                                    onChange={(e) => setData('account_holder_name', e.target.value)}
                                    placeholder="e.g. Ramesh Kumar"
                                    className={inputClass('account_holder_name', 'capitalize')}
                                />
                                {errors.account_holder_name && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.account_holder_name}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Account Number */}
                            <div>
                                <label htmlFor="sp-bank_account" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Account Number
                                </label>
                                <input
                                    id="sp-bank_account"
                                    type="text"
                                    value={data.bank_account}
                                    onChange={(e) => setData('bank_account', e.target.value)}
                                    placeholder="e.g. 1234567890"
                                    className={inputClass('bank_account', 'font-mono')}
                                />
                                {errors.bank_account && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.bank_account}</p>
                                )}
                            </div>

                            {/* IFSC Code */}
                            <div>
                                <label htmlFor="sp-ifsc_code" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    IFSC Code
                                </label>
                                <input
                                    id="sp-ifsc_code"
                                    type="text"
                                    value={data.ifsc_code}
                                    onChange={(e) => setData('ifsc_code', e.target.value.toUpperCase())}
                                    placeholder="e.g. SBIN0001234"
                                    className={inputClass('ifsc_code', 'font-mono uppercase')}
                                />
                                {errors.ifsc_code && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.ifsc_code}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* GST INFO (READ-ONLY) */}
                <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <FileText className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">GST Verification</h3>
                                <p className="text-xs text-slate-400 mt-0.5">GST details cannot be modified here.</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 space-y-3">
                        <div className="flex items-start gap-3 p-3.5 bg-slate-50/50 rounded-lg border border-slate-100/40">
                            <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shrink-0 mt-0.5">
                                <Hash className="h-4 w-4 text-primary" />
                            </div>
                            <div className="min-w-0">
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">GST Number</span>
                                <span className="text-xs font-semibold text-slate-700 font-mono">
                                    {seller?.gst_number || '—'}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 p-3.5 bg-slate-50/50 rounded-lg border border-slate-100/40">
                            <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shrink-0 mt-0.5">
                                <FileText className="h-4 w-4 text-primary" />
                            </div>
                            <div className="min-w-0">
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">GST Certificate</span>
                                {seller?.gst_photo ? (
                                    <a
                                        href={seller.gst_photo}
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

                        <p className="text-[10px] text-slate-400 mt-2">
                            GST number and certificate cannot be changed here. Contact admin support to update GST details.
                        </p>
                    </div>
                </div>

                {/* SAVE BUTTON */}
                <div className="flex items-center justify-end gap-3 pt-2">
                    <ActionButton
                        type="submit"
                        disabled={processing}
                        loading={processing}
                        variant="primary"
                        icon={Save}
                        className="px-6"
                    >
                        Save Changes
                    </ActionButton>
                </div>
            </form>

            {/* ─── ADMIN AUDIT & ACTION BAR ─── */}
            {isAdmin && (
                <div className="bg-white rounded-lg border border-slate-200 overflow-hidden mt-6">
                    <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">
                                <ShieldCheck className="h-4.5 w-4.5 text-slate-600" />
                            </div>
                            <div>
                                <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">Seller Audit & Action</h3>
                                <p className="text-[10px] text-slate-400 mt-0.5">Determine seller verification and login status.</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6 bg-slate-50/40">
                        <div className="flex items-start gap-3">
                            {user?.account_status === 'suspended' ? (
                                <Lock className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                            ) : seller?.status === 'pending' ? (
                                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                            ) : seller?.status === 'approved' ? (
                                <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                            ) : (
                                <Ban className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                            )}
                            <div>
                                <p className="text-xs font-semibold text-slate-700">
                                    {user?.account_status === 'suspended' ? (
                                        'Seller Account Suspended'
                                    ) : seller?.status === 'pending' ? (
                                        'Audit Compliance Warning'
                                    ) : seller?.status === 'approved' ? (
                                        'Account Verified & Active'
                                    ) : (
                                        'Seller Registration Rejected'
                                    )}
                                </p>
                                <p className="text-[10px] text-slate-500 mt-0.5 leading-normal max-w-xl">
                                    {user?.account_status === 'suspended' ? (
                                        'This seller\'s user account is suspended. They are blocked from logging in or listing books.'
                                    ) : seller?.status === 'pending' ? (
                                        'Before approving, make sure that both the GST Number and GST Certificate matches the business name and details entered.'
                                    ) : seller?.status === 'approved' ? (
                                        'This bookstore profile is verified. You can suspend this seller if they violate store policies.'
                                    ) : (
                                        'This seller registration has been rejected. You can re-evaluate and approve them if needed.'
                                    )}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3 shrink-0">
                            {seller?.status === 'pending' ? (
                                <>
                                    <ActionButton
                                        onClick={() => handleStatusUpdate('approved')}
                                        disabled={statusUpdating !== null}
                                        loading={statusUpdating === 'approved'}
                                        variant="emerald"
                                        icon={Check}
                                    >
                                        Verify & Approve
                                    </ActionButton>
                                    <ActionButton
                                        onClick={() => handleStatusUpdate('rejected')}
                                        disabled={statusUpdating !== null}
                                        loading={statusUpdating === 'rejected'}
                                        variant="rose"
                                        icon={Ban}
                                    >
                                        Reject Registration
                                    </ActionButton>
                                </>
                            ) : seller?.status === 'approved' ? (
                                user?.account_status === 'suspended' ? (
                                    <ActionButton
                                        onClick={() => handleStatusUpdate('approved')}
                                        disabled={statusUpdating !== null}
                                        loading={statusUpdating === 'approved'}
                                        variant="emerald"
                                        icon={Check}
                                    >
                                        Reactivate / Unsuspend
                                    </ActionButton>
                                ) : (
                                    <ActionButton
                                        onClick={() => handleStatusUpdate('suspended')}
                                        disabled={statusUpdating !== null}
                                        loading={statusUpdating === 'suspended'}
                                        variant="rose"
                                        icon={Lock}
                                    >
                                        Suspend Seller
                                    </ActionButton>
                                )
                            ) : (
                                <ActionButton
                                    onClick={() => handleStatusUpdate('approved')}
                                    disabled={statusUpdating !== null}
                                    loading={statusUpdating === 'approved'}
                                    variant="emerald"
                                    icon={Check}
                                >
                                    Re-evaluate & Approve
                                </ActionButton>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
