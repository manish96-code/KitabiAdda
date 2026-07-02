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
        banners: settings?.banners || [],
        // Rewards System Configs
        rewards_status: settings?.rewards_status || 'active',
        coin_conversion_rate_rs: settings?.coin_conversion_rate_rs !== undefined ? settings.coin_conversion_rate_rs : 100,
        coin_conversion_rate_coins: settings?.coin_conversion_rate_coins !== undefined ? settings.coin_conversion_rate_coins : 4,
        signup_bonus_coins: settings?.signup_bonus_coins !== undefined ? settings.signup_bonus_coins : 50,
        book_review_bonus_coins: settings?.book_review_bonus_coins !== undefined ? settings.book_review_bonus_coins : 5,
        rider_review_bonus_coins: settings?.rider_review_bonus_coins !== undefined ? settings.rider_review_bonus_coins : 5,
        return_period_days: settings?.return_period_days !== undefined ? settings.return_period_days : 7,
        rewards_redemption_status: settings?.rewards_redemption_status || 'active',
        coin_redemption_rate_coins: settings?.coin_redemption_rate_coins !== undefined ? settings.coin_redemption_rate_coins : 1,
        coin_redemption_rate_rs: settings?.coin_redemption_rate_rs !== undefined ? settings.coin_redemption_rate_rs : 1,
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

                {/* Rewards & Loyalty Coins Section */}
                <div className="border-t border-slate-100 pt-6">
                    <h3 className="text-sm font-bold text-slate-800 mb-1">Rewards & Loyalty Coins</h3>
                    <p className="text-xs text-slate-400 mb-4">Configure signup bonuses, earn-rates for placed orders, review rewards, and checkout coin redemption.</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        {/* Coins system status */}
                        <div>
                            <label htmlFor="rewards_status" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Coins Earning Status</span>
                            </label>
                            <select
                                id="rewards_status"
                                value={data.rewards_status}
                                onChange={(e) => setData('rewards_status', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 focus:border-primary/50 focus:ring-primary/10 bg-white py-2.5 px-4 text-sm text-slate-700 focus:ring-2 focus:outline-none"
                            >
                                <option value="active">Active (Customers earn coins)</option>
                                <option value="inactive">Inactive (Earning disabled)</option>
                            </select>
                        </div>

                        {/* Redemption status toggle */}
                        <div>
                            <label htmlFor="rewards_redemption_status" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Checkout Redemption Status</span>
                            </label>
                            <select
                                id="rewards_redemption_status"
                                value={data.rewards_redemption_status}
                                onChange={(e) => setData('rewards_redemption_status', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 focus:border-primary/50 focus:ring-primary/10 bg-white py-2.5 px-4 text-sm text-slate-700 focus:ring-2 focus:outline-none"
                            >
                                <option value="active">Active (Redeem coins for discounts)</option>
                                <option value="inactive">Inactive (Redemption disabled)</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 border-t border-slate-50 pt-4">
                        {/* Conversion Rate: Rs */}
                        <div>
                            <label htmlFor="coin_conversion_rate_rs" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Earn Conversion: Minimum Amount (₹)</span>
                            </label>
                            <input
                                id="coin_conversion_rate_rs"
                                type="number"
                                min="1"
                                value={data.coin_conversion_rate_rs}
                                onChange={(e) => setData('coin_conversion_rate_rs', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 px-4 text-sm text-slate-700 focus:ring-2 focus:outline-none"
                            />
                            <p className="mt-2 text-[11px] text-slate-400">Rupees needed to trigger coin award (e.g., 100).</p>
                        </div>

                        {/* Conversion Rate: Coins */}
                        <div>
                            <label htmlFor="coin_conversion_rate_coins" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Earn Conversion: Coins Credited</span>
                            </label>
                            <input
                                id="coin_conversion_rate_coins"
                                type="number"
                                min="1"
                                value={data.coin_conversion_rate_coins}
                                onChange={(e) => setData('coin_conversion_rate_coins', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 px-4 text-sm text-slate-700 focus:ring-2 focus:outline-none"
                            />
                            <p className="mt-2 text-[11px] text-slate-400">Coins awarded per minimum Rupees (e.g., 4).</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 border-t border-slate-50 pt-4">
                        {/* Signup Bonus */}
                        <div>
                            <label htmlFor="signup_bonus_coins" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Signup Bonus (Coins)</span>
                            </label>
                            <input
                                id="signup_bonus_coins"
                                type="number"
                                min="0"
                                value={data.signup_bonus_coins}
                                onChange={(e) => setData('signup_bonus_coins', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 px-4 text-sm text-slate-700 focus:ring-2 focus:outline-none"
                            />
                        </div>

                        {/* Return Period Lock */}
                        <div>
                            <label htmlFor="return_period_days" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Return Period Lock (Days)</span>
                            </label>
                            <input
                                id="return_period_days"
                                type="number"
                                min="0"
                                value={data.return_period_days}
                                onChange={(e) => setData('return_period_days', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 px-4 text-sm text-slate-700 focus:ring-2 focus:outline-none"
                            />
                            <p className="mt-2 text-[11px] text-slate-400">Days to hold coins "On the Way" before making them active/usable.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 border-t border-slate-50 pt-4">
                        {/* Book Review Coins */}
                        <div>
                            <label htmlFor="book_review_bonus_coins" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Book Review Bonus (Coins)</span>
                            </label>
                            <input
                                id="book_review_bonus_coins"
                                type="number"
                                min="0"
                                value={data.book_review_bonus_coins}
                                onChange={(e) => setData('book_review_bonus_coins', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 px-4 text-sm text-slate-700 focus:ring-2 focus:outline-none"
                            />
                        </div>

                        {/* Rider Review Coins */}
                        <div>
                            <label htmlFor="rider_review_bonus_coins" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Rider Rating Bonus (Coins)</span>
                            </label>
                            <input
                                id="rider_review_bonus_coins"
                                type="number"
                                min="0"
                                value={data.rider_review_bonus_coins}
                                onChange={(e) => setData('rider_review_bonus_coins', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 px-4 text-sm text-slate-700 focus:ring-2 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-50 pt-4">
                        {/* Redemption rate: coins */}
                        <div>
                            <label htmlFor="coin_redemption_rate_coins" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Redemption Rate: Coins</span>
                            </label>
                            <input
                                id="coin_redemption_rate_coins"
                                type="number"
                                min="1"
                                value={data.coin_redemption_rate_coins}
                                onChange={(e) => setData('coin_redemption_rate_coins', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 px-4 text-sm text-slate-700 focus:ring-2 focus:outline-none"
                            />
                        </div>

                        {/* Redemption rate: Rs */}
                        <div>
                            <label htmlFor="coin_redemption_rate_rs" className="block text-xs font-bold text-slate-600 mb-1.5">
                                <span>Redemption Rate: Discount Value (₹)</span>
                            </label>
                            <input
                                id="coin_redemption_rate_rs"
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={data.coin_redemption_rate_rs}
                                onChange={(e) => setData('coin_redemption_rate_rs', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 px-4 text-sm text-slate-700 focus:ring-2 focus:outline-none"
                            />
                            <p className="mt-2 text-[11px] text-slate-400">Discount amount in ₹ per redeemed coins quantity above.</p>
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
