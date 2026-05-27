import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import {
    ArrowLeft,
    Save,
    Loader2,
    User,
    Store,
    Landmark,
    MapPin,
} from 'lucide-react';
import usePincodeAutofill from '@/hooks/usePincodeAutofill';
import useIfscAutofill from '@/hooks/useIfscAutofill';

export default function EditProfile({ seller, user }) {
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
        post(route('seller.profile.update'));
    };

    // Auto-fill city/state based on pincode input
    usePincodeAutofill({
        pincode: data.pincode,
        initialPincode: seller?.pincode,
        city: data.city,
        state: data.state,
        setData,
        setError,
        clearErrors
    });

    // Auto-fill bank name based on IFSC input
    useIfscAutofill({
        ifsc: data.ifsc_code,
        initialIfsc: seller?.ifsc_code,
        bankName: data.bank_name,
        setData
    });

    return (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto pb-12 text-slate-700">
            <Head title="Edit Profile - KitabiAdda" />

            {/* ─── BACK LINK ─── */}
            <Link
                href={route('seller.profile')}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-all duration-200 group"
            >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to Profile</span>
            </Link>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* ─── PERSONAL DETAILS SECTION ─── */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100/70 flex items-center justify-center">
                                <User className="h-5 w-5 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Personal Details</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Your account information.</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Name Input */}
                            <div>
                                <label htmlFor="name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Full Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. Ramesh Kumar"
                                    className={`w-full rounded-xl border ${errors.name ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none capitalize`}
                                />
                                {errors.name && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.name}</p>
                                )}
                            </div>

                            {/* Email Input */}
                            <div>
                                <label htmlFor="email" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Email Address <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="e.g. ramesh@email.com"
                                    className={`w-full rounded-xl border ${errors.email ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                />
                                {errors.email && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.email}</p>
                                )}
                            </div>
                        </div>

                        {/* Mobile Input */}
                        <div className="max-w-xs">
                            <label htmlFor="mobile" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Mobile Number <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="mobile"
                                type="text"
                                maxLength={10}
                                value={data.mobile}
                                onChange={(e) => setData('mobile', e.target.value)}
                                placeholder="e.g. 9876543210"
                                className={`w-full rounded-xl border ${errors.mobile ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                            />
                            {errors.mobile && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.mobile}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* ─── SHOP & ADDRESS SECTION ─── */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100/70 flex items-center justify-center">
                                <Store className="h-5 w-5 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Shop & Address</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Your bookstore details and address.</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-6 space-y-4">
                        {/* Shop Name */}
                        <div>
                            <label htmlFor="shop_name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Shop Name <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="shop_name"
                                type="text"
                                value={data.shop_name}
                                onChange={(e) => setData('shop_name', e.target.value)}
                                placeholder="e.g. Sharma Book Depot"
                                className={`w-full rounded-xl border ${errors.shop_name ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none capitalize`}
                            />
                            {errors.shop_name && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.shop_name}</p>
                            )}
                        </div>

                        {/* Full Address */}
                        <div>
                            <label htmlFor="address" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Full Address <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="address"
                                type="text"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                placeholder="e.g. 123, Main Market, Near Bus Stand"
                                className={`w-full rounded-xl border ${errors.address ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none capitalize`}
                            />
                            {errors.address && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.address}</p>
                            )}
                        </div>

                        {/* City, State, Pincode Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {/* Pincode */}
                            <div>
                                <label htmlFor="pincode" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Pincode <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="pincode"
                                    type="text"
                                    maxLength={6}
                                    value={data.pincode}
                                    onChange={(e) => setData('pincode', e.target.value)}
                                    placeholder="e.g. 302001"
                                    className={`w-full rounded-xl border ${errors.pincode ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm font-mono text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                />
                                {errors.pincode && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.pincode}</p>
                                )}
                            </div>

                            {/* City */}
                            <div>
                                <label htmlFor="city" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    City <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="city"
                                    type="text"
                                    value={data.city}
                                    onChange={(e) => setData('city', e.target.value)}
                                    placeholder="e.g. Jaipur"
                                    className={`w-full rounded-xl border ${errors.city ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none capitalize`}
                                />
                                {errors.city && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.city}</p>
                                )}
                            </div>

                            {/* State */}
                            <div>
                                <label htmlFor="state" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    State <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="state"
                                    type="text"
                                    value={data.state}
                                    onChange={(e) => setData('state', e.target.value)}
                                    placeholder="e.g. Rajasthan"
                                    className={`w-full rounded-xl border ${errors.state ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none capitalize`}
                                />
                                {errors.state && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.state}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ─── BANK DETAILS SECTION ─── */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100/70 flex items-center justify-center">
                                <Landmark className="h-5 w-5 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Bank & Payout Details</h3>
                                <p className="text-xs text-slate-400 mt-0.5">For receiving payouts from book sales. (Optional)</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Bank Name */}
                            <div>
                                <label htmlFor="bank_name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Bank Name
                                </label>
                                <input
                                    id="bank_name"
                                    type="text"
                                    value={data.bank_name}
                                    onChange={(e) => setData('bank_name', e.target.value)}
                                    placeholder="e.g. State Bank of India"
                                    className={`w-full rounded-xl border ${errors.bank_name ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-250 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none capitalize`}
                                />
                                {errors.bank_name && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.bank_name}</p>
                                )}
                            </div>

                            {/* Account Holder Name */}
                            <div>
                                <label htmlFor="account_holder_name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Account Holder Name
                                </label>
                                <input
                                    id="account_holder_name"
                                    type="text"
                                    value={data.account_holder_name}
                                    onChange={(e) => setData('account_holder_name', e.target.value)}
                                    placeholder="e.g. Ramesh Kumar"
                                    className={`w-full rounded-xl border ${errors.account_holder_name ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-250 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none capitalize`}
                                />
                                {errors.account_holder_name && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.account_holder_name}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Bank Account */}
                            <div>
                                <label htmlFor="bank_account" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Account Number
                                </label>
                                <input
                                    id="bank_account"
                                    type="text"
                                    value={data.bank_account}
                                    onChange={(e) => setData('bank_account', e.target.value)}
                                    placeholder="e.g. 1234567890"
                                    className={`w-full rounded-xl border ${errors.bank_account ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm font-mono text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                />
                                {errors.bank_account && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.bank_account}</p>
                                )}
                            </div>

                            {/* IFSC Code */}
                            <div>
                                <label htmlFor="ifsc_code" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    IFSC Code
                                </label>
                                <input
                                    id="ifsc_code"
                                    type="text"
                                    value={data.ifsc_code}
                                    onChange={(e) => setData('ifsc_code', e.target.value.toUpperCase())}
                                    placeholder="e.g. SBIN0001234"
                                    className={`w-full rounded-xl border ${errors.ifsc_code ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100/10'} bg-white py-2.5 px-4 text-sm font-mono text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none uppercase`}
                                />
                                {errors.ifsc_code && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.ifsc_code}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ─── GST INFO (READ-ONLY) ─── */}
                <div className="bg-slate-50 rounded-2xl border border-slate-100 p-5">
                    <div className="flex items-start gap-3">
                        <MapPin className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                        <div>
                            <p className="text-xs font-bold text-slate-500">GST Number: <span className="font-mono text-slate-700">{seller?.gst_number || '—'}</span></p>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                                GST number and certificate cannot be changed here. Contact admin support if you need to update your GST details.
                            </p>
                        </div>
                    </div>
                </div>

                {/* ─── ACTIONS ─── */}
                <div className="flex items-center justify-end gap-3 pt-2">
                    <Link
                        href={route('seller.profile')}
                        className="inline-flex h-10 px-5 items-center justify-center rounded-xl border border-slate-200 text-xs font-bold text-slate-650 hover:bg-slate-50 transition-all duration-200"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex h-10 px-6 items-center justify-center gap-2 rounded-xl bg-slate-900 text-xs font-bold text-white shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                        {processing ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Save className="h-4 w-4" />
                        )}
                        <span>{processing ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                </div>
            </form>
        </div>
    );
}

EditProfile.layout = (page) => <SellerLayout children={page} />;
