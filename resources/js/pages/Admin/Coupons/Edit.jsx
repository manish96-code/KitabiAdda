import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import {
    ArrowLeft,
    Ticket,
    Save,
    Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Edit({ coupon }) {
    // Helper to format Laravel datetime to browser datetime-local format (YYYY-MM-DDTHH:MM)
    const formatDatetimeLocal = (dateStr) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            // Adjust for local timezone offset
            const offset = date.getTimezoneOffset();
            date.setMinutes(date.getMinutes() - offset);
            return date.toISOString().slice(0, 16);
        } catch (e) {
            return '';
        }
    };

    const { data, setData, put, processing, errors } = useForm({
        coupon_code: coupon.coupon_code || '',
        type: coupon.type || 'fixed',
        value: coupon.value ? parseFloat(coupon.value) : '',
        min_order_amount: coupon.min_order_amount ? parseFloat(coupon.min_order_amount) : '',
        max_discount_amount: coupon.max_discount_amount ? parseFloat(coupon.max_discount_amount) : '',
        is_active: coupon.is_active ? 1 : 0,
        start_date: formatDatetimeLocal(coupon.start_date),
        end_date: formatDatetimeLocal(coupon.end_date),
        usage_limit: coupon.usage_limit || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.coupons.update', coupon.id), {
            onSuccess: () => toast.success('Coupon updated successfully!'),
            onError: () => toast.error('Please fix the validation errors below.'),
        });
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
            <Head title={`Edit Coupon: ${coupon.coupon_code} - Admin`} />

            {/* ─── BACK LINK ─── */}
            <Link
                href={route('admin.coupons.index')}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-all duration-200 group"
            >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to Coupons</span>
            </Link>

            {/* ─── FORM CARD ─── */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center">
                            <Ticket className="h-5 w-5 text-amber-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-extrabold text-slate-800 tracking-tight">Edit Coupon</h2>
                            <p className="text-xs text-slate-400 mt-0.5">
                                Modify rules and limits for <span className="font-semibold text-slate-600">"{coupon.coupon_code}"</span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        
                        {/* Coupon Code */}
                        <div className="md:col-span-2">
                            <label htmlFor="coupon_code" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Coupon Code <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="coupon_code"
                                type="text"
                                value={data.coupon_code}
                                onChange={(e) => setData('coupon_code', e.target.value.toUpperCase())}
                                placeholder="e.g. FESTIVE50, KITABI200"
                                className={`w-full rounded-xl border ${errors.coupon_code ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'} bg-white py-2.5 px-4 text-sm font-mono tracking-wider text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                            />
                            {errors.coupon_code && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.coupon_code}</p>
                            )}
                        </div>

                        {/* Type */}
                        <div>
                            <label htmlFor="type" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Discount Type <span className="text-rose-500">*</span>
                            </label>
                            <select
                                id="type"
                                value={data.type}
                                onChange={(e) => {
                                    setData(data => ({
                                        ...data,
                                        type: e.target.value,
                                        // Reset max discount if type is fixed
                                        max_discount_amount: e.target.value === 'fixed' ? '' : data.max_discount_amount
                                    }));
                                }}
                                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-4 text-xs font-semibold text-slate-700 transition-all duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none cursor-pointer"
                            >
                                <option value="fixed">Fixed Flat Amount (₹)</option>
                                <option value="percent">Percentage Discount (%)</option>
                            </select>
                            {errors.type && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.type}</p>
                            )}
                        </div>

                        {/* Value */}
                        <div>
                            <label htmlFor="value" className="block text-xs font-bold text-slate-600 mb-1.5">
                                {data.type === 'percent' ? 'Discount Percentage (%)' : 'Discount Flat Value (₹)'} <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="value"
                                type="number"
                                step="any"
                                value={data.value}
                                onChange={(e) => setData('value', e.target.value)}
                                placeholder={data.type === 'percent' ? 'e.g. 10, 25' : 'e.g. 50, 150'}
                                className={`w-full rounded-xl border ${errors.value ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                            />
                            {errors.value && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.value}</p>
                            )}
                        </div>

                        {/* Minimum Order Amount */}
                        <div>
                            <label htmlFor="min_order_amount" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Minimum Order Requirement (₹) <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="min_order_amount"
                                type="number"
                                step="any"
                                value={data.min_order_amount}
                                onChange={(e) => setData('min_order_amount', e.target.value)}
                                placeholder="e.g. 499"
                                className={`w-full rounded-xl border ${errors.min_order_amount ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                            />
                            {errors.min_order_amount && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.min_order_amount}</p>
                            )}
                        </div>

                        {/* Maximum Discount Amount */}
                        <div>
                            <label htmlFor="max_discount_amount" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Maximum Discount Limit (₹) {data.type === 'percent' && <span className="text-rose-500">*</span>}
                            </label>
                            <input
                                id="max_discount_amount"
                                type="number"
                                step="any"
                                value={data.max_discount_amount}
                                onChange={(e) => setData('max_discount_amount', e.target.value)}
                                placeholder={data.type === 'fixed' ? 'Not applicable for Flat discount' : 'e.g. 200'}
                                disabled={data.type === 'fixed'}
                                className={`w-full rounded-xl border ${errors.max_discount_amount ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed`}
                            />
                            {errors.max_discount_amount && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.max_discount_amount}</p>
                            )}
                        </div>

                        {/* Total Usage Limit */}
                        <div>
                            <label htmlFor="usage_limit" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Usage Limit (Max total times usable)
                            </label>
                            <input
                                id="usage_limit"
                                type="number"
                                value={data.usage_limit}
                                onChange={(e) => setData('usage_limit', e.target.value)}
                                placeholder="e.g. 100 (Leave blank for unlimited)"
                                className={`w-full rounded-xl border ${errors.usage_limit ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                            />
                            {errors.usage_limit && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.usage_limit}</p>
                            )}
                        </div>

                        {/* Active Status Status */}
                        <div>
                            <label htmlFor="is_active" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Coupon Status <span className="text-rose-500">*</span>
                            </label>
                            <select
                                id="is_active"
                                value={data.is_active}
                                onChange={(e) => setData('is_active', parseInt(e.target.value))}
                                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-4 text-xs font-semibold text-slate-700 transition-all duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none cursor-pointer"
                            >
                                <option value={1}>Active / Enable</option>
                                <option value={0}>Inactive / Disable</option>
                            </select>
                            {errors.is_active && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.is_active}</p>
                            )}
                        </div>

                        {/* Start Date */}
                        <div>
                            <label htmlFor="start_date" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Validity Starts from
                            </label>
                            <input
                                id="start_date"
                                type="datetime-local"
                                value={data.start_date}
                                onChange={(e) => setData('start_date', e.target.value)}
                                className={`w-full rounded-xl border ${errors.start_date ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none cursor-pointer`}
                            />
                            {errors.start_date && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.start_date}</p>
                            )}
                        </div>

                        {/* End Date */}
                        <div>
                            <label htmlFor="end_date" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Validity Expiry on
                            </label>
                            <input
                                id="end_date"
                                type="datetime-local"
                                value={data.end_date}
                                onChange={(e) => setData('end_date', e.target.value)}
                                className={`w-full rounded-xl border ${errors.end_date ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none cursor-pointer`}
                            />
                            {errors.end_date && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.end_date}</p>
                            )}
                        </div>

                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <Link
                            href={route('admin.coupons.index')}
                            className="inline-flex h-9 px-4 items-center justify-center rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all duration-200"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex h-9 px-5 items-center justify-center gap-2 rounded-xl bg-indigo-600 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/35 hover:bg-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
        </div>
    );
}

Edit.layout = AdminLayout;

