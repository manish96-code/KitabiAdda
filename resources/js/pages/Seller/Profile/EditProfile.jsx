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
import toast from 'react-hot-toast';

export default function EditProfile({ seller, user }) {
    const { data, setData, post, processing, errors } = useForm({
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
        post(route('seller.profile.update'), {
            onSuccess: () => toast.success('Profile updated successfully!'),
            onError: () => toast.error('Please fix the errors below.'),
        });
    };

    // Reusable input component
    const InputField = ({ id, label, required = false, type = 'text', placeholder, mono = false, ...rest }) => (
        <div>
            <label htmlFor={id} className="block text-xs font-bold text-slate-600 mb-1.5">
                {label} {required && <span className="text-rose-500">*</span>}
            </label>
            <input
                id={id}
                type={type}
                value={data[id]}
                onChange={(e) => setData(id, e.target.value)}
                placeholder={placeholder}
                className={`w-full rounded-xl border ${errors[id] ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none ${mono ? 'font-mono' : ''}`}
                {...rest}
            />
            {errors[id] && (
                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors[id]}</p>
            )}
        </div>
    );

    return (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto pb-12">
            <Head title="Edit Profile - KitabiAdda" />

            {/* ─── BACK LINK ─── */}
            <Link
                href={route('seller.profile')}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-primary transition-all duration-200 group"
            >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to Profile</span>
            </Link>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* ─── PERSONAL DETAILS SECTION ─── */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center">
                                <User className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Personal Details</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Your account information.</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InputField id="name" label="Full Name" required placeholder="e.g. Ramesh Kumar" />
                            <InputField id="email" label="Email Address" required type="email" placeholder="e.g. ramesh@email.com" />
                        </div>
                        <div className="max-w-xs">
                            <InputField id="mobile" label="Mobile Number" required placeholder="e.g. 9876543210" maxLength={10} />
                        </div>
                    </div>
                </div>

                {/* ─── SHOP & ADDRESS SECTION ─── */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center">
                                <Store className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Shop & Address</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Your bookstore details and address.</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 space-y-4">
                        <InputField id="shop_name" label="Shop Name" required placeholder="e.g. Sharma Book Depot" />
                        <InputField id="address" label="Full Address" required placeholder="e.g. 123, Main Market, Near Bus Stand" />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <InputField id="city" label="City" required placeholder="e.g. Jaipur" />
                            <InputField id="state" label="State" required placeholder="e.g. Rajasthan" />
                            <InputField id="pincode" label="Pincode" required placeholder="e.g. 302001" maxLength={6} mono />
                        </div>
                    </div>
                </div>

                {/* ─── BANK DETAILS SECTION ─── */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center">
                                <Landmark className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Bank & Payout Details</h3>
                                <p className="text-xs text-slate-400 mt-0.5">For receiving payouts from book sales. (Optional)</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InputField id="bank_name" label="Bank Name" placeholder="e.g. State Bank of India" />
                            <InputField id="account_holder_name" label="Account Holder Name" placeholder="e.g. Ramesh Kumar" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InputField id="bank_account" label="Account Number" placeholder="e.g. 1234567890" mono />
                            <InputField id="ifsc_code" label="IFSC Code" placeholder="e.g. SBIN0001234" mono />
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
                        className="inline-flex h-10 px-5 items-center justify-center rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all duration-200"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex h-10 px-6 items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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

EditProfile.layout = SellerLayout;
