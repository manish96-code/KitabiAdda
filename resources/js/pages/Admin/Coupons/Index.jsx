import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import Searchbar from '@/components/Searchbar';
import PageHeader from '@/components/PageHeader';
import EditButton from '@/components/EditButton';
import DeleteButton from '@/components/DeleteButton';
import { formatCurrency } from '../../../utils/helpers';
import {
    Ticket,
    Plus,
    ChevronLeft,
    ChevronRight,
    Calendar,
    CheckCircle,
    XCircle,
    AlertCircle,
    Hash,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Index({ 
    coupons = { data: [], links: [], current_page: 1, last_page: 1, total: 0 }, 
    history = { data: [], links: [], current_page: 1, last_page: 1, total: 0 },
    filters = {} 
}) {
    const [search, setSearch] = useState(filters.search || '');

    // Initialize active tab based on whether history_page is present in the URL query params
    const getInitialTab = () => {
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            return urlParams.has('history_page') ? 'history' : 'all';
        }
        return 'all';
    };
    const [activeTab, setActiveTab] = useState(getInitialTab);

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
        <div className="space-y-4 animate-fade-in">
            <Head title="Coupons - Admin" />

            <PageHeader
                title="Coupons & Offers"
                subtitle={`Manage discount codes — ${coupons.total} total coupon${coupons.total !== 1 ? 's' : ''}`}
                icon={Ticket}
                border={true}
                actions={
                    <Link
                        href={route('admin.coupons.create')}
                        className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 transition-all duration-200 hover:bg-primary/95"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Add Coupon</span>
                    </Link>
                }
            />

            {/* ─── TABS NAVIGATION ─── */}
            <div className="flex border-b border-slate-200 gap-2">
                <button
                    type="button"
                    onClick={() => setActiveTab('all')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                        activeTab === 'all'
                            ? 'border-primary text-primary bg-primary/5 rounded-t-lg font-bold'
                            : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                    }`}
                >
                    <Ticket className="h-4 w-4" />
                    <span>All Coupons</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                        activeTab === 'history'
                            ? 'border-primary text-primary bg-primary/5 rounded-t-lg font-bold'
                            : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                    }`}
                >
                    <Calendar className="h-4 w-4" />
                    <span>Usage History ({history.total})</span>
                </button>
            </div>

            {/* ─── SEARCH ─── */}
            <Searchbar
                placeholder={activeTab === 'all' ? "Search coupons by code..." : "Search by coupon code, order number, customer..."}
                value={search}
                onChange={setSearch}
                onClear={() => setSearch('')}
                size="md"
                className="max-w-md w-full"
            />

            {/* ─── TABS CONTENT ─── */}
            {activeTab === 'all' && (
                coupons.data.length > 0 ? (
                    <>
                        <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-white">
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left">
                                    <thead>
                                        <tr className="border-b border-slate-100 bg-slate-50/40">
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                <div className="flex items-center gap-1.5">
                                                    <Hash className="h-3 w-3" />
                                                    ID
                                                </div>
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                Coupon Code
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                Discount Value
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                Min Order Amount
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                Usage (Used/Limit)
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                Expiry Date
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider text-right">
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
                                                    <td className="px-4 py-2.5">
                                                        <span className="text-xs font-bold text-slate-400">#{coupon.id}</span>
                                                    </td>
                                                    <td className="px-4 py-2.5">
                                                        <div className="flex items-center gap-2">
                                                            <Ticket className="h-4 w-4 text-primary" />
                                                            <span className="text-xs font-extrabold text-slate-800 font-mono tracking-wide">
                                                                {coupon.coupon_code}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-2.5">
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
                                                    <td className="px-4 py-2.5">
                                                        <span className="text-xs font-semibold text-slate-600">
                                                            {coupon.min_order_amount 
                                                                ? `₹${parseFloat(coupon.min_order_amount)}` 
                                                                : '₹0'
                                                            }
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2.5">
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
                                                                                : 'bg-primary'
                                                                        }`}
                                                                        style={{ width: `${Math.min(100, (coupon.used_count / coupon.usage_limit) * 100)}%` }}
                                                                    />
                                                                </div>
                                                            ) : (
                                                                <div className="h-1.5 w-full bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center">
                                                                    <span className="text-[7px] text-primary font-bold">UNLIMITED</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-2.5">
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
                                                    <td className="px-4 py-2.5">
                                                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${status.classes}`}>
                                                            <StatusIcon className="h-3 w-3" />
                                                            {status.label}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2.5 text-right">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <EditButton 
                                                                href={route('admin.coupons.edit', coupon.id)} 
                                                                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-primary transition-colors cursor-pointer"
                                                                title="Edit Coupon" 
                                                            />
                                                            <DeleteButton onClick={() => handleDelete(coupon)} title="Delete Coupon" />
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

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
                                                            ? 'bg-primary text-white'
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
                    <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 bg-white border border-slate-200 rounded-lg">
                        <div className="h-16 w-16 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                            <Ticket className="h-8 w-8 text-primary" />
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
                                className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 transition-all duration-200 hover:bg-primary/95"
                            >
                                <Plus className="h-4 w-4" />
                                <span>Create First Coupon</span>
                            </Link>
                        )}
                    </div>
                )
            )}

            {activeTab === 'history' && (
                history.data.length > 0 ? (
                    <>
                        <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-white">
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left">
                                    <thead>
                                        <tr className="border-b border-slate-100 bg-slate-50/40">
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                Order ID
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                Customer
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                Coupon Code
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                Discount Deducted
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider text-center">
                                                Order Status
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                                Used Date
                                            </th>
                                            <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                                        {history.data.map((order) => (
                                            <tr key={order.id} className="hover:bg-slate-50/40 transition-colors duration-150">
                                                <td className="px-4 py-2.5 font-mono font-bold text-slate-800">
                                                    #{order.order_number}
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-slate-800 capitalize leading-tight">
                                                            {order.user?.name || 'Unknown User'}
                                                        </p>
                                                        <p className="text-[10px] text-slate-400 truncate max-w-[200px] mt-0.5">
                                                            {order.user?.email}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-2.5 py-0.5 text-[10px] font-extrabold text-primary font-mono tracking-wide">
                                                        <Ticket className="h-3 w-3" />
                                                        {order.coupon_code}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2.5 font-bold text-emerald-600 text-sm">
                                                    -{formatCurrency(order.coupon_discount)}
                                                </td>
                                                <td className="px-4 py-2.5 text-center">
                                                    <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold capitalize ${
                                                        order.status === 'delivered' ? 'bg-emerald-50 text-emerald-700' :
                                                        order.status === 'cancelled' ? 'bg-rose-50 text-rose-700' :
                                                        order.status === 'pending' ? 'bg-amber-50 text-amber-700' :
                                                        'bg-blue-50 text-blue-700'
                                                    }`}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2.5 text-slate-500 font-medium">
                                                    {new Date(order.created_at).toLocaleDateString('en-IN', {
                                                        day: 'numeric',
                                                        month: 'short',
                                                        year: 'numeric',
                                                    })}
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <Link
                                                        href={route('admin.orders.show', order.id)}
                                                        className="inline-flex h-7 px-2.5 items-center gap-1 rounded-md border border-slate-200 bg-white text-[10px] font-bold text-slate-550 hover:bg-slate-50 hover:text-primary transition-colors cursor-pointer"
                                                    >
                                                        View Order
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {history.last_page > 1 && (
                                <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50/30">
                                    <p className="text-[10px] font-semibold text-slate-400">
                                        Page {history.current_page} of {history.last_page} • {history.total} usage records
                                    </p>
                                    <div className="flex items-center gap-1">
                                        {history.links.map((link, index) => {
                                            if (!link.url) return null;

                                            const isPrev = index === 0;
                                            const isNext = index === history.links.length - 1;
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
                                                            ? 'bg-primary text-white'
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
                    <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 bg-white border border-slate-200 rounded-lg">
                        <div className="h-16 w-16 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                            <Ticket className="h-8 w-8 text-primary" />
                        </div>
                        <div className="space-y-1.5">
                            <h3 className="text-sm font-bold text-slate-700">
                                No usage history records found
                            </h3>
                            <p className="text-xs text-slate-400 max-w-sm">
                                {search
                                    ? 'Try adjusting your search query to find usage history.'
                                    : 'Discount codes will appear here as soon as customers start using them.'
                                }
                            </p>
                        </div>
                    </div>
                )
            )}
        </div>
    );
}

Index.layout = (page) => <AdminLayout children={page} noCard={true} />;

