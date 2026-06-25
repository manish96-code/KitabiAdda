import React from 'react';
import { useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import SettingsLayout from '@/layouts/SettingsLayout';
import {
    Settings as SettingsIcon,
    Percent,
    Save,
    Loader2,
    ShieldAlert
} from 'lucide-react';

export default function PlatformSettings({ settings }) {
    const formatDateTimeLocal = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        const pad = (num) => String(num).padStart(2, '0');
        const year = d.getFullYear();
        const month = pad(d.getMonth() + 1);
        const day = pad(d.getDate());
        const hours = pad(d.getHours());
        const minutes = pad(d.getMinutes());
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const { data, setData, post, processing, errors } = useForm({
        admin_commission: settings?.admin_commission !== undefined ? settings.admin_commission : 30.00,
        combo_discount: settings?.combo_discount !== undefined ? settings.combo_discount : 10.00,
        global_discount_name: settings?.global_discount_name || '',
        global_discount: settings?.global_discount !== undefined ? settings.global_discount : 0.00,
        global_discount_starts_at: formatDateTimeLocal(settings?.global_discount_starts_at),
        global_discount_expires_at: formatDateTimeLocal(settings?.global_discount_expires_at),
        about_title: settings?.about_title !== undefined ? settings.about_title : 'About KitabiAdda',
        about_content: settings?.about_content !== undefined ? settings.about_content : '',
        banners: settings?.banners || []
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.settings.save'));
    };

    return (
        <>
            <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <SettingsIcon className="h-5 w-5 text-primary animate-spin-slow" />
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-slate-800 tracking-tight">Commission Configuration</h2>
                        <p className="text-xs text-slate-400 mt-0.5">Determine the split ratio between platform fees and seller payouts.</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="admin_commission" className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                            <span>Admin Commission Rate</span>
                            <span className="text-rose-500">*</span>
                        </label>

                        <div className="relative w-full rounded-lg shadow-sm">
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
                                className={`w-full rounded-lg border ${errors.admin_commission
                                        ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                        : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                    } bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                            />
                        </div>

                        {errors.admin_commission && (
                            <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.admin_commission}</p>
                        )}

                        <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                            The platform cut of each sold book. For example, setting this to 30.00% will divide sales so the platform receives 30% and the seller receives 70%.
                        </p>
                    </div>

                    <div>
                        <label htmlFor="combo_discount" className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                            <span>Combo Discount Rate (Bundle)</span>
                            <span className="text-rose-500">*</span>
                        </label>

                        <div className="relative w-full rounded-lg shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                <Percent className="h-4 w-4" />
                            </div>
                            <input
                                id="combo_discount"
                                type="number"
                                step="0.01"
                                min="0"
                                max="100"
                                value={data.combo_discount}
                                onChange={(e) => setData('combo_discount', e.target.value)}
                                placeholder="10.00"
                                className={`w-full rounded-lg border ${errors.combo_discount
                                        ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                        : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                    } bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                            />
                        </div>

                        {errors.combo_discount && (
                            <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.combo_discount}</p>
                        )}

                        <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                            The discount rate applied to Frequently Bought Together (Combo) bundles when purchasing two or more books together.
                        </p>
                    </div>
                </div>

                {/* Global Promotional Offer Section */}
                <div className="border-t border-slate-100 pt-6">
                    <h3 className="text-sm font-bold text-slate-800 mb-1">Global Promotional Offer</h3>
                    <p className="text-xs text-slate-400 mb-4">Set a platform-wide discount that automatically starts and expires based on a scheduled time window.</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Offer Name */}
                        <div>
                            <label htmlFor="global_discount_name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Offer Name</span>
                            </label>
                            <input
                                id="global_discount_name"
                                type="text"
                                value={data.global_discount_name}
                                onChange={(e) => setData('global_discount_name', e.target.value)}
                                placeholder="e.g. Monsoon Mega Sale"
                                className={`w-full rounded-lg border ${errors.global_discount_name
                                        ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                        : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                    } bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                            />
                            {errors.global_discount_name && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.global_discount_name}</p>
                            )}
                            <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                                The name of the campaign displayed to customers on the storefront.
                            </p>
                        </div>

                        {/* Global Discount % */}
                        <div>
                            <label htmlFor="global_discount" className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                                <span>Global Discount Rate (%)</span>
                                <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative w-full rounded-lg shadow-sm">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                    <Percent className="h-4 w-4" />
                                </div>
                                <input
                                    id="global_discount"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="100"
                                    value={data.global_discount}
                                    onChange={(e) => setData('global_discount', e.target.value)}
                                    placeholder="0.00"
                                    className={`w-full rounded-lg border ${errors.global_discount
                                            ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                            : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                        } bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                />
                            </div>
                            {errors.global_discount && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.global_discount}</p>
                            )}
                            <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                                The extra percentage discount applied to the seller's listed price. Set to 0.00 to disable.
                            </p>
                        </div>

                        {/* Starts At */}
                        <div>
                            <label htmlFor="global_discount_starts_at" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Offer Start Date & Time</span>
                            </label>
                            <input
                                id="global_discount_starts_at"
                                type="datetime-local"
                                value={data.global_discount_starts_at}
                                onChange={(e) => setData('global_discount_starts_at', e.target.value)}
                                className={`w-full rounded-lg border ${errors.global_discount_starts_at
                                        ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                        : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                    } bg-white py-2.5 px-4 text-sm text-slate-700 transition-all duration-200 focus:ring-2 focus:outline-none`}
                            />
                            {errors.global_discount_starts_at && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.global_discount_starts_at}</p>
                            )}
                            <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                                When the offer should become active. Leave blank to start immediately.
                            </p>
                        </div>

                        {/* Expires At */}
                        <div>
                            <label htmlFor="global_discount_expires_at" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Offer End Date & Time</span>
                            </label>
                            <input
                                id="global_discount_expires_at"
                                type="datetime-local"
                                value={data.global_discount_expires_at}
                                onChange={(e) => setData('global_discount_expires_at', e.target.value)}
                                className={`w-full rounded-lg border ${errors.global_discount_expires_at
                                        ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                        : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                    } bg-white py-2.5 px-4 text-sm text-slate-700 transition-all duration-200 focus:ring-2 focus:outline-none`}
                            />
                            {errors.global_discount_expires_at && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.global_discount_expires_at}</p>
                            )}
                            <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                                When the offer should automatically expire and turn off. Leave blank for no expiry.
                            </p>
                        </div>
                    </div>
                </div>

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

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex h-9 px-5 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 hover:bg-primary/95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
        </>
    );
}

PlatformSettings.layout = (page) => (
    <AdminLayout>
        <SettingsLayout activeTab="platform">{page}</SettingsLayout>
    </AdminLayout>
);
