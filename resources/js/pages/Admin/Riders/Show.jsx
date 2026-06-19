import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import RiderProfile from '@/components/RiderProfile';
import ActionButton from '@/components/ActionButton';
import {
    ArrowLeft, ShieldCheck, Clock, Ban, AlertTriangle, 
    Calendar, Bike, ChevronLeft, ChevronRight, X, Lock
} from 'lucide-react';

const RiderShow = ({ rider, user, orders = { data: [], links: [], current_page: 1, last_page: 1, total: 0 } }) => {
    const getStatusConfig = (status, userAccountStatus) => {
        const configs = {
            approved:  { label: 'Verified & Approved',    icon: ShieldCheck, classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' },
            pending:   { label: 'Pending Verification',   icon: Clock,       classes: 'bg-amber-50  text-amber-700  border border-amber-200/50'  },
            suspended: { label: 'Account Suspended',      icon: Ban,         classes: 'bg-rose-50   text-rose-700   border border-rose-200/50'   },
            rejected:  { label: 'Registration Rejected',  icon: Ban,         classes: 'bg-rose-50   text-rose-700   border border-rose-200/50'   },
        };
        if (userAccountStatus === 'suspended') {
            return configs.suspended;
        }
        return configs[status] || configs.pending;
    };

    const [statusUpdating, setStatusUpdating] = useState(null);

    const handleStatusUpdate = (newStatus) => {
        router.post(route('admin.riders.status', rider.id), { status: newStatus }, {
            preserveScroll: true,
            onStart:  () => setStatusUpdating(newStatus),
            onFinish: () => setStatusUpdating(null),
        });
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto pb-12">
            <Head title={`${user?.name || 'Rider'} Profile - Admin`} />

            <Link href={route('admin.riders')}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-primary transition-all duration-200 group">
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                Back to Riders
            </Link>

            {/* Rider profile + edit form (built-in) */}
            <RiderProfile
                rider={rider}
                user={user}
                profileUpdateUrl={route('admin.riders.update', rider.id)}
            />

            {/* Verification Action Bar */}
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50 flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">
                        <ShieldCheck className="h-4.5 w-4.5 text-slate-600" />
                    </div>
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">Rider Audit & Action</h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">Determine rider verification and login status.</p>
                    </div>
                </div>
                <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6 bg-slate-50/40">
                    <div className="flex items-start gap-3">
                        {user?.account_status === 'suspended' ? (
                            <Lock className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                        ) : rider?.status === 'pending' ? (
                            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                        ) : rider?.status === 'approved' ? (
                            <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                            <Ban className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                        )}
                        <div>
                            <p className="text-xs font-semibold text-slate-700">
                                {user?.account_status === 'suspended' ? (
                                    'Rider Account Suspended'
                                ) : rider?.status === 'pending' ? (
                                    'Audit Compliance Warning'
                                ) : rider?.status === 'approved' ? (
                                    'Account Verified & Active'
                                ) : (
                                    'Rider Registration Rejected'
                                )}
                            </p>
                            <p className="text-[10px] text-slate-500 mt-0.5 leading-normal max-w-xl">
                                {user?.account_status === 'suspended' ? (
                                    'This rider\'s user account is suspended. They are blocked from logging in or receiving order assignments.'
                                ) : rider?.status === 'pending' ? (
                                    'Before approving, make sure that both the Driving License and Aadhaar Card images match the personal names, vehicle type, and details entered.'
                                ) : rider?.status === 'approved' ? (
                                    'This rider profile is verified. You can suspend this rider if they violate delivery policies.'
                                ) : (
                                    'This rider registration has been rejected. You can re-evaluate and approve them if needed.'
                                )}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-3 shrink-0">
                        {rider?.status === 'pending' ? (
                            <>
                                <ActionButton
                                    onClick={() => handleStatusUpdate('approved')}
                                    disabled={statusUpdating !== null}
                                    loading={statusUpdating === 'approved'}
                                    variant="emerald"
                                    icon={ShieldCheck}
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
                        ) : rider?.status === 'approved' ? (
                            user?.account_status === 'suspended' ? (
                                <ActionButton
                                    onClick={() => handleStatusUpdate('approved')}
                                    disabled={statusUpdating !== null}
                                    loading={statusUpdating === 'approved'}
                                    variant="emerald"
                                    icon={ShieldCheck}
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
                                    Suspend Rider
                                </ActionButton>
                            )
                        ) : (
                            <ActionButton
                                onClick={() => handleStatusUpdate('approved')}
                                disabled={statusUpdating !== null}
                                loading={statusUpdating === 'approved'}
                                variant="emerald"
                                icon={ShieldCheck}
                            >
                                Re-evaluate & Approve
                            </ActionButton>
                        )}
                    </div>
                </div>
            </div>

            {/* Ride History Section */}
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs mt-6">
                <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                            <Bike className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Rider Delivery History</h3>
                            <p className="text-xs text-slate-400 mt-0.5">List of delivery runs assigned to this rider.</p>
                        </div>
                    </div>
                </div>

                <div className="p-6">
                    {orders.data.length > 0 ? (
                        <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left text-xs">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50/50 text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                                            <th className="px-4 py-3">Order ID</th>
                                            <th className="px-4 py-3">Customer</th>
                                            <th className="px-4 py-3">Date</th>
                                            <th className="px-4 py-3">Payout</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-150 text-slate-650">
                                        {orders.data.map((order) => {
                                            const address = order.shipping_address || {};
                                            const isDelivered = order.rider_status === 'delivered';
                                            const isCancelled = order.rider_status === 'cancelled';
                                            const isRejected  = order.rider_status === 'rejected';
                                            
                                            return (
                                                <tr key={order.id} className="hover:bg-slate-50/30 transition-colors">
                                                    <td className="px-4 py-3 font-mono font-bold text-slate-800 uppercase tracking-tight">
                                                        #{order.order_number}
                                                    </td>
                                                    <td className="px-4 py-3 truncate max-w-[150px] font-semibold text-slate-700 capitalize">
                                                        {address.receiver_name || address.name || '—'}
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-500 font-medium">
                                                        {order.delivered_at ? (
                                                            <span className="flex items-center gap-1">
                                                                <Calendar className="h-3 w-3 text-slate-400" />
                                                                {new Date(order.delivered_at).toLocaleDateString('en-IN', {
                                                                    day: 'numeric', month: 'short'
                                                                })}
                                                            </span>
                                                        ) : (
                                                            <span className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase">
                                                                <Clock className="h-3 w-3 text-slate-400" /> In Progress
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 font-bold">
                                                        {isRejected ? (
                                                            <span className="text-rose-500 text-[10px] uppercase font-bold">No Payout</span>
                                                        ) : (
                                                            <span className="text-emerald-600 font-extrabold">+₹50</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black capitalize tracking-wider ${
                                                            isDelivered ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                                            isCancelled ? 'bg-red-50 text-red-700 border border-red-100' :
                                                            isRejected  ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                                                            'bg-blue-50 text-blue-700 border border-blue-100'
                                                        }`}>
                                                            {order.rider_status || 'Pending'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <Link
                                                            href={route('admin.orders.show', order.id)}
                                                            className="inline-flex h-7 px-2.5 items-center justify-center rounded-md border border-slate-200 bg-white text-[10px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                                                        >
                                                            Details
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {orders.last_page > 1 && (
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3 border-t border-slate-200 bg-slate-50/30">
                                    <p className="text-[10px] font-semibold text-slate-400">
                                        Page {orders.current_page} of {orders.last_page} • {orders.total} total runs
                                    </p>
                                    <div className="flex items-center gap-1">
                                        {orders.links.map((link, index) => {
                                            if (!link.url) return null;

                                            let label = link.label;
                                            const isPrev = label.includes('Previous');
                                            const isNext = label.includes('Next');

                                            return (
                                                <Link
                                                    key={index}
                                                    href={link.url}
                                                    preserveState
                                                    preserveScroll
                                                    className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-md text-[10px] font-bold transition-colors ${link.active
                                                        ? 'bg-primary text-white'
                                                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                                        }`}
                                                >
                                                    {isPrev ? <ChevronLeft className="h-3.5 w-3.5" /> : isNext ? <ChevronRight className="h-3.5 w-3.5" /> : <span dangerouslySetInnerHTML={{ __html: label }} />}
                                                </Link>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-8 bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
                            <p className="text-xs font-bold text-slate-500">No rides completed by this rider yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

RiderShow.layout = AdminLayout;

export default RiderShow;
