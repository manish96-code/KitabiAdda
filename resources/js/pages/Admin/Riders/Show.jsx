import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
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

    // --- Action handler to trigger status updates ---
    const handleStatusUpdate = (newStatus) => {
        router.post(route('admin.riders.status', rider.id), { status: newStatus }, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`Rider status updated to ${newStatus.toUpperCase()}`);
            },
            onError: (errors) => {
                toast.error(errors?.status || 'Failed to update status.');
            }
        });
    };

    // Helper to format labels
    const formatLabel = (field) => {
        return field.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    };

    // Document Card Component
    const DocumentCard = ({ title, path }) => {
        const docUrl = path ? `/storage/${path}` : null;
        return (
            <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-sm transition-all duration-200">
                <div className="p-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">{title}</span>
                    {docUrl && (
                        <a 
                            href={docUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                        >
                            <ExternalLink className="h-3 w-3" />
                            <span>View Full</span>
                        </a>
                    )}
                </div>
                <div className="aspect-[4/3] flex items-center justify-center bg-slate-200/60 relative group">
                    {docUrl ? (
                        <>
                            <img 
                                src={docUrl} 
                                alt={title} 
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                                <a 
                                    href={docUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2 rounded-full bg-white text-slate-800 hover:bg-slate-50 transition-colors shadow-lg cursor-pointer"
                                    title="Open Image"
                                >
                                    <Eye className="h-4.5 w-4.5" />
                                </a>
                            </div>
                        </>
                    ) : (
                        <div className="text-center p-4">
                            <FileText className="h-10 w-10 text-slate-400 mx-auto mb-1.5" />
                            <span className="text-[10px] text-slate-500 font-medium">No Document Uploaded</span>
                        </div>
                    )}
                </div>
            </div>
        );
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

            {/* TOP OVERVIEW CARD */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        {/* Avatar */}
                        <div className="relative h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center font-extrabold text-xl shadow-lg shadow-orange-500/15 shrink-0">
                            {user?.name ? user.name.substring(0, 2).toUpperCase() : 'RD'}
                            <span
                                className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-white"
                                style={{ backgroundColor: statusConfig.dotColor }}
                            />
                        </div>
                        <div>
                            <h1 className="text-xl font-extrabold text-slate-800 tracking-tight capitalize">
                                {user?.name || 'Delivery Partner'}
                            </h1>
                            <p className="text-sm text-slate-400 font-medium mt-0.5 capitalize">
                                Rider Profile ID: #{rider?.id}
                            </p>
                            <div className="mt-2">
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusConfig.classes}`}>
                                    <StatusIcon className="h-3 w-3" />
                                    {statusConfig.label}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Member Since Card */}
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 min-w-[150px] text-center">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                            Registered On
                        </span>
                        <span className="text-sm font-bold text-slate-700 block mt-1.5">
                            {rider?.created_at ? new Date(rider.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                        </span>
                    </div>
                </div>
            </div>

            {/* DETAILS CONTAINER */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. PERSONAL DETAILS CARD */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                                <User className="h-4.5 w-4.5 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">Account Details</h3>
                                <p className="text-[10px] text-slate-400 mt-0.5">Personal information from sign up.</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Full Name</span>
                            <span className="text-xs font-semibold text-slate-700 capitalize mt-0.5 block">{user?.name || '—'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Email Address</span>
                            <span className="text-xs font-semibold text-slate-700 mt-0.5 block">{user?.email || '—'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Mobile Number</span>
                            <span className="text-xs font-semibold text-slate-700 font-mono mt-0.5 block">{user?.mobile || '—'}</span>
                        </div>
                    </div>
                </div>

                {/* 2. VEHICLE & REGISTRATION DETAILS */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center">
                                <Bike className="h-4.5 w-4.5 text-orange-600" />
                            </div>
                            <div>
                                <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">Vehicle & Licensing</h3>
                                <p className="text-[10px] text-slate-400 mt-0.5">Documents and logistics data.</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Vehicle Type</span>
                                <span className="text-xs font-semibold text-slate-700 mt-0.5 block capitalize">{rider?.vehicle_type || '—'}</span>
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Vehicle Number</span>
                                <span className="text-xs font-semibold text-slate-700 font-mono mt-0.5 block uppercase">{rider?.vehicle_number || '—'}</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Driving License No</span>
                                <span className="text-xs font-semibold text-slate-700 font-mono mt-0.5 block uppercase">{rider?.driving_license_no || '—'}</span>
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Aadhaar Card No</span>
                                <span className="text-xs font-semibold text-slate-700 font-mono mt-0.5 block">{rider?.aadhaar_no || '—'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. ADDRESS CARD */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden md:col-span-2">
                    <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                                <MapPin className="h-4.5 w-4.5 text-emerald-600" />
                            </div>
                            <div>
                                <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">Residential Address</h3>
                                <p className="text-[10px] text-slate-400 mt-0.5">Address proof and coordinates.</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="sm:col-span-2">
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Street Address</span>
                            <span className="text-xs font-semibold text-slate-700 mt-0.5 block capitalize leading-relaxed">
                                {rider?.address || '—'}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-1 gap-4 sm:gap-2">
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">City</span>
                                <span className="text-xs font-semibold text-slate-700 mt-0.5 block capitalize">{rider?.city || '—'}</span>
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">State</span>
                                <span className="text-xs font-semibold text-slate-700 mt-0.5 block capitalize">{rider?.state || '—'}</span>
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Pincode</span>
                                <span className="text-xs font-semibold text-slate-700 font-mono mt-0.5 block">{rider?.pincode || '—'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 4. DOCUMENT AUDIT GALLERY */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden md:col-span-2">
                    <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                                <FileText className="h-4.5 w-4.5 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">Verification Documents</h3>
                                <p className="text-[10px] text-slate-400 mt-0.5">Official uploads for drivers license and identity cards.</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <DocumentCard title="Driving License Front" path={rider?.dl_photo_front} />
                        <DocumentCard title="Driving License Back" path={rider?.dl_photo_back} />
                        <DocumentCard title="Aadhaar Card Front" path={rider?.aadhaar_photo_front} />
                        <DocumentCard title="Aadhaar Card Back" path={rider?.aadhaar_photo_back} />
                    </div>
                </div>

                {/* 5. VERIFICATION ACTION BAR */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden md:col-span-2">
                    <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">
                                <ShieldCheck className="h-4.5 w-4.5 text-slate-600" />
                            </div>
                            <div>
                                <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">Rider Audit & Action</h3>
                                <p className="text-[10px] text-slate-400 mt-0.5">Determine account status based on verification checks.</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6 bg-slate-50/40">
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                                <p className="text-xs font-semibold text-slate-700">Audit Compliance Warning</p>
                                <p className="text-[10px] text-slate-500 mt-0.5 leading-normal max-w-xl">
                                    Before approving, make sure that both the Driving License and Aadhaar Card images match the personal names, vehicle type, and details entered.
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3 shrink-0">
                            {rider?.status === 'pending' ? (
                                <>
                                    <button
                                        onClick={() => handleStatusUpdate('approved')}
                                        className="inline-flex h-10 px-5 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-md shadow-emerald-600/10 hover:bg-emerald-700 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                                    >
                                        <UserCheck className="h-4 w-4" />
                                        <span>Verify & Approve</span>
                                    </button>
                                    <button
                                        onClick={() => handleStatusUpdate('suspended')}
                                        className="inline-flex h-10 px-5 items-center justify-center gap-2 rounded-xl bg-rose-600 text-xs font-bold text-white shadow-md shadow-rose-600/10 hover:bg-rose-700 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                                    >
                                        <Ban className="h-4 w-4" />
                                        <span>Suspend / Reject</span>
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={() => handleStatusUpdate('pending')}
                                    className="inline-flex h-10 px-6 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                                >
                                    <Lock className="h-4 w-4" />
                                    <span>Reset Verification (Pending Audit)</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

RiderShow.layout = AdminLayout;

export default RiderShow;
