import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import RiderProfile from '@/components/RiderProfile';
import ActionButton from '@/components/ActionButton';
import { 
    ArrowLeft, 
    User, 
    Bike, 
    MapPin, 
    FileText, 
    ShieldCheck, 
    Clock, 
    Ban,
    UserCheck,
    Lock,
    ExternalLink,
    AlertTriangle,
    Eye
} from 'lucide-react';
import toast from 'react-hot-toast';

const RiderShow = ({ rider, user }) => {
    /* Status configuration */
    const getStatusConfig = (status) => {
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
            }
        };
        return configs[status] || configs.pending;
    };

    const statusConfig = getStatusConfig(rider?.status);
    const StatusIcon = statusConfig.icon;

    const [statusUpdating, setStatusUpdating] = useState(null);

    // --- Action handler to trigger status updates ---
    const handleStatusUpdate = (newStatus) => {
        router.post(route('admin.riders.status', rider.id), { status: newStatus }, {
            preserveScroll: true,
            onStart: () => setStatusUpdating(newStatus),
            onFinish: () => setStatusUpdating(null),
        });
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto pb-12">
            <Head title={`${user?.name || 'Rider'} Profile - Admin`} />

            {/* Back link */}
            <Link
                href={route('admin.riders')}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-all duration-200 group"
            >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to Riders</span>
            </Link>

            {/* Rider profile details and verification documents */}
            <RiderProfile rider={rider} user={user} />

            {/* 5. VERIFICATION ACTION BAR */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden md:col-span-2">
                <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">
                            <ShieldCheck className="h-4.5 w-4.5 text-slate-600" />
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">Rider Audit & Action</h3>
                            <p className="text-[10px] text-slate-400 mt-0.5">Determine rider verification status.</p>
                        </div>
                    </div>
                </div>
                <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6 bg-slate-50/40">
                    <div className="flex items-start gap-3">
                        {rider?.status === 'pending' ? (
                            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                        ) : rider?.status === 'approved' ? (
                            <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                            <Ban className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                        )}
                        <div>
                            <p className="text-xs font-semibold text-slate-700">
                                {rider?.status === 'pending' ? (
                                    'Audit Compliance Warning'
                                ) : rider?.status === 'approved' ? (
                                    'Account Verified & Active'
                                ) : (
                                    'Account Suspended / Blocked'
                                )}
                            </p>
                            <p className="text-[10px] text-slate-500 mt-0.5 leading-normal max-w-xl">
                                {rider?.status === 'pending' ? (
                                    'Before approving, make sure that both the Driving License and Aadhaar Card images match the personal names, vehicle type, and details entered.'
                                ) : rider?.status === 'approved' ? (
                                    'This rider profile is currently verified. You can temporarily suspend this account if they violate delivery policies.'
                                ) : (
                                    'This account is currently blocked from delivering. Reactivating it will restore their listing and assignment permissions.'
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
                                    onClick={() => handleStatusUpdate('suspended')}
                                    disabled={statusUpdating !== null}
                                    loading={statusUpdating === 'suspended'}
                                    variant="rose"
                                    icon={Ban}
                                >
                                    Suspend / Reject
                                </ActionButton>
                            </>
                        ) : rider?.status === 'approved' ? (
                            <ActionButton
                                onClick={() => handleStatusUpdate('suspended')}
                                disabled={statusUpdating !== null}
                                loading={statusUpdating === 'suspended'}
                                variant="rose"
                                icon={Ban}
                            >
                                Suspend Rider
                            </ActionButton>
                        ) : (
                            <ActionButton
                                onClick={() => handleStatusUpdate('approved')}
                                disabled={statusUpdating !== null}
                                loading={statusUpdating === 'approved'}
                                variant="emerald"
                                icon={ShieldCheck}
                            >
                                Reactivate Rider
                            </ActionButton>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

RiderShow.layout = AdminLayout;

export default RiderShow;
