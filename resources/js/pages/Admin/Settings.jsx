import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import {
    Settings,
    Percent,
    Save,
    Loader2,
    ShieldAlert,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';

export default function SettingsPage({ settings }) {
    const { data, setData, post, processing, errors } = useForm({
        admin_commission: settings?.admin_commission !== undefined ? settings.admin_commission : 30.00,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.settings.save'));
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
            <Head title="System Settings - Admin" />

            {/* ─── PAGE HEADER ─── */}
            <PageHeader
                title="System Settings"
                subtitle="Configure application-wide variables, payouts settings, and commission thresholds."
            />

            {/* ─── SETTINGS CONTAINER ─── */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-200 hover:border-slate-300">
                {/* Header Section */}
                <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                            <Settings className="h-5 w-5 text-indigo-600 animate-spin-slow" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-slate-800 tracking-tight">Commission Configuration</h2>
                            <p className="text-xs text-slate-400 mt-0.5">Determine the split ratio between platform fees and seller payouts.</p>
                        </div>
                    </div>
                </div>

                {/* Form Section */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div>
                        <label htmlFor="admin_commission" className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                            <span>Admin Commission Rate</span>
                            <span className="text-rose-500">*</span>
                        </label>
                        
                        <div className="relative max-w-xs rounded-lg shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                <Percent className="h-4 w-4" />
                            </div>
                            <input
                                id="admin_commission"
                                type="number"
                                step="0.01"
                                min="0"
                                max="100"
                                value={data.admin_commission}
                                onChange={(e) => setData('admin_commission', e.target.value)}
                                placeholder="30.00"
                                className={`w-full rounded-lg border ${
                                    errors.admin_commission 
                                        ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' 
                                        : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'
                                } bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                required
                            />
                        </div>
                        
                        {errors.admin_commission && (
                            <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.admin_commission}</p>
                        )}
                        
                        <p className="mt-2 text-xs text-slate-400 leading-normal">
                            This percentage defines the platform cut of each sold book. For example, setting this to 30.00% will divide sales so the platform receives 30% and the seller receives 70%.
                        </p>
                    </div>

                    {/* Information Alert Box */}
                    <div className="rounded-lg bg-amber-50/50 border border-amber-250 p-4">
                        <div className="flex gap-3">
                            <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <h4 className="text-xs font-bold text-amber-800">Please Note</h4>
                                <p className="text-xs text-amber-700/90 leading-normal">
                                    Modifying the admin commission rate will only affect **new orders** placed after this update. 
                                    Existing orders and past reports will retain the historic commission rate they were created with.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Form Action Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex h-9 px-5 items-center justify-center gap-2 rounded-lg bg-indigo-600 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/35 hover:bg-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                            {processing ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Save className="h-4 w-4" />
                            )}
                            <span>{processing ? 'Saving Settings...' : 'Save Settings'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

SettingsPage.layout = AdminLayout;
