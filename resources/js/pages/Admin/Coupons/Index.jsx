import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import {
    Ticket,
    Plus,
    Search,
    Edit3,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Calendar,
    CheckCircle,
    XCircle,
    AlertCircle,
    Hash,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Index({ coupons = { data: [], links: [], current_page: 1, last_page: 1, total: 0 }, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    // Debounced search
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(route('admin.coupons.index'), {
                search: search || undefined,
            }, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 400);
        return () => clearTimeout(timeout);
    }, [search]);

    const handleDelete = (coupon) => {
        if (confirm(`Are you sure you want to delete coupon code "${coupon.coupon_code}"?`)) {
            router.delete(route('admin.coupons.destroy', coupon.id), {
                preserveScroll: true,
                onSuccess: () => toast.success(`Coupon "${coupon.coupon_code}" deleted!`),
                onError: () => toast.error('Failed to delete coupon.'),
            });
        }
    };

    // Helper to determine status badge
    const getStatusDetails = (coupon) => {
        if (!coupon.is_active) {
            return {
                label: 'Inactive',
                classes: 'bg-slate-100 text-slate-500 border border-slate-200/50',
                icon: XCircle
            };
        }

        const now = new Date();
        if (coupon.start_date && new Date(coupon.start_date) > now) {
            return {
                label: 'Scheduled',
                classes: 'bg-blue-50 text-blue-700 border border-blue-200/50',
                icon: Calendar
            };
        }

        if (coupon.end_date && new Date(coupon.end_date) < now) {
            return {
                label: 'Expired',
                classes: 'bg-rose-50 text-rose-700 border border-rose-200/50',
                icon: AlertCircle
            };
        }

        if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
            return {
                label: 'Limit Reached',
                classes: 'bg-amber-50 text-amber-700 border border-amber-200/50',
                icon: AlertCircle
            };
        }

        return {
            label: 'Active',
            classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200/50',
            icon: CheckCircle
        };
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <Head title="Coupons - Admin" />

            {/* ─── HEADER ROW ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                    <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                        <Ticket className="h-5 w-5 text-indigo-600" />
                        Coupons & Offers
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                        Manage discount codes — {coupons.total} total coupon{coupons.total !== 1 ? 's' : ''}
                    </p>
                </div>
                <Link
                    href={route('admin.coupons.create')}
                    className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all duration-200 hover:bg-indigo-700"
                >
                    <Plus className="h-4 w-4" />
                    <span>Add Coupon</span>
                </Link>
            </div>

            {/* ─── SEARCH ─── */}
            <div className="max-w-md">
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Search className="h-4 w-4" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search coupons by code..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-slate-700 placeholder-slate-400 transition-all duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                    />
                </div>
            </div>

            {/* ─── TABLE ─── */}
            {coupons.data.length > 0 ? (
                <>
                    <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/40">
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            <div className="flex items-center gap-1.5">
                                                <Hash className="h-3 w-3" />
                                                ID
                                            </div>
                                        </th>
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            Coupon Code
                                        </th>
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            Discount Value
                                        </th>
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            Min Order Amount
                                        </th>
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            Usage (Used/Limit)
                                        </th>
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            Expiry Date
                                        </th>
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {coupons.data.map((coupon) => {
                                        const status = getStatusDetails(coupon);
                                        const StatusIcon = status.icon;

                                        return (
                                            <tr key={coupon.id} className="hover:bg-slate-50/40 transition-colors duration-150">
                                                {/* ID */}
                                                <td className="px-5 py-3.5">
                                                    <span className="text-xs font-bold text-slate-400">#{coupon.id}</span>
                                                </td>

                                                {/* Code */}
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        <Ticket className="h-4 w-4 text-indigo-500" />
                                                        <span className="text-xs font-extrabold text-slate-800 font-mono tracking-wide">
                                                            {coupon.coupon_code}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Value */}
                                                <td className="px-5 py-3.5">
                                                    <span className="text-xs font-bold text-slate-800">
                                                        {coupon.type === 'percent' 
                                                            ? `${parseFloat(coupon.value)}%` 
                                                            : `₹${parseFloat(coupon.value)}`
                                                        }
                                                    </span>
                                                    {coupon.type === 'percent' && coupon.max_discount_amount && (
                                                        <span className="block text-[9px] font-semibold text-slate-400">
                                                            Max: ₹{parseFloat(coupon.max_discount_amount)}
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Min Order */}
                                                <td className="px-5 py-3.5">
                                                    <span className="text-xs font-semibold text-slate-600">
                                                        {coupon.min_order_amount 
                                                            ? `₹${parseFloat(coupon.min_order_amount)}` 
                                                            : '₹0'
                                                        }
                                                    </span>
                                                </td>

                                                {/* Usage limit */}
                                                <td className="px-5 py-3.5">
                                                    <div className="flex flex-col gap-1 w-28">
                                                        <div className="flex justify-between text-[9px] font-bold text-slate-500">
                                                            <span>{coupon.used_count} used</span>
                                                            <span>{coupon.usage_limit ? `${coupon.usage_limit} max` : '∞'}</span>
                                                        </div>
                                                        {coupon.usage_limit ? (
                                                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                                <div 
                                                                    className={`h-full rounded-full transition-all duration-300 ${
                                                                        (coupon.used_count / coupon.usage_limit) >= 0.9 
                                                                            ? 'bg-rose-500' 
                                                                            : (coupon.used_count / coupon.usage_limit) >= 0.5 
                                                                            ? 'bg-amber-500' 
                                                                            : 'bg-indigo-500'
                                                                    }`}
                                                                    style={{ width: `${Math.min(100, (coupon.used_count / coupon.usage_limit) * 100)}%` }}
                                                                />
                                                            </div>
                                                        ) : (
                                                            <div className="h-1.5 w-full bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center">
                                                                <span className="text-[7px] text-indigo-400 font-bold">UNLIMITED</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Expiry Date */}
                                                <td className="px-5 py-3.5">
                                                    <span className="text-xs font-semibold text-slate-500">
                                                        {coupon.end_date 
                                                            ? new Date(coupon.end_date).toLocaleDateString('en-IN', {
                                                                  day: 'numeric',
                                                                  month: 'short',
                                                                  year: 'numeric'
                                                              }) 
                                                            : 'Never Expire'
                                                        }
                                                    </span>
                                                </td>

                                                {/* Status */}
                                                <td className="px-5 py-3.5">
                                                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${status.classes}`}>
                                                        <StatusIcon className="h-3 w-3" />
                                                        {status.label}
                                                    </span>
                                                </td>

                                                {/* Actions */}
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <Link
                                                            href={route('admin.coupons.edit', coupon.id)}
                                                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-indigo-600 transition-colors cursor-pointer"
                                                            title="Edit Coupon"
                                                        >
                                                            <Edit3 className="h-3.5 w-3.5" />
                                                        </Link>
                                                        <button
                                                            onClick={() => handleDelete(coupon)}
                                                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 bg-white text-rose-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                                                            title="Delete Coupon"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* ─── PAGINATION ─── */}
                        {coupons.last_page > 1 && (
                            <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50/30">
                                <p className="text-[10px] font-semibold text-slate-400">
                                    Page {coupons.current_page} of {coupons.last_page} • {coupons.total} total coupons
                                </p>
                                <div className="flex items-center gap-1">
                                    {coupons.links.map((link, index) => {
                                        if (!link.url) return null;

                                        const isPrev = index === 0;
                                        const isNext = index === coupons.links.length - 1;
                                        const isCurrent = link.active;

                                        if (!isPrev && !isNext && !isCurrent) return null;

                                        return (
                                            <Link
                                                key={index}
                                                href={link.url}
                                                preserveState
                                                preserveScroll
                                                className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-md text-[10px] font-bold transition-colors ${
                                                    isCurrent
                                                        ? 'bg-indigo-600 text-white shadow-sm'
                                                        : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                                                }`}
                                            >
                                                {isPrev ? <ChevronLeft className="h-3.5 w-3.5" /> :
                                                 isNext ? <ChevronRight className="h-3.5 w-3.5" /> :
                                                 link.label}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                    <div className="h-16 w-16 rounded-2xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                        <Ticket className="h-8 w-8 text-indigo-500" />
                    </div>
                    <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-slate-700">
                            {search ? 'No coupons match your search' : 'No coupons created yet'}
                        </h3>
                        <p className="text-xs text-slate-400 max-w-sm">
                            {search
                                ? 'Try adjusting your search code to find your discount coupons.'
                                : 'Start running promotional campaigns by creating your first coupon.'
                            }
                        </p>
                    </div>
                    {!search && (
                        <Link
                            href={route('admin.coupons.create')}
                            className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all duration-200"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Create First Coupon</span>
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}

Index.layout = AdminLayout;
