import React, { useState, useRef } from 'react';
import { useForm } from '@inertiajs/react';
import {
    Save, Loader2, User, Bike, MapPin, FileText,
    ShieldCheck, Clock, Ban, ExternalLink, Eye, Camera,
} from 'lucide-react';
import usePincodeAutofill from '@/hooks/usePincodeAutofill';
import ActionButton from '@/components/ActionButton';

export default function RiderProfile({
    rider,
    user,
    profileUpdateUrl,
}) {
    /* Status config */
    const getStatusConfig = (status, userAccountStatus) => {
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
            },
            rejected: {
                label: 'Registration Rejected',
                icon: Ban,
                classes: 'bg-rose-50 text-rose-700 border border-rose-200/50',
                dotColor: '#ef4444',
            },
        };
        if (userAccountStatus === 'suspended') {
            return configs.suspended;
        }
        return configs[status] || configs.pending;
    };

    const statusConfig = getStatusConfig(rider?.status, user?.account_status);
    const StatusIcon = statusConfig.icon;

    /* Profile image */
    const fileInputRef = useRef(null);
    const [imagePreview, setImagePreview] = useState(null);

    /* Profile edit form */
    const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
        _method: 'put',
        name: user?.name || '',
        mobile: user?.mobile || '',
        vehicle_type: rider?.vehicle_type || 'bike',
        vehicle_number: rider?.vehicle_number || '',
        driving_license_no: rider?.driving_license_no || '',
        aadhaar_no: rider?.aadhaar_no || '',
        address: rider?.address || '',
        city: rider?.city || '',
        state: rider?.state || '',
        pincode: rider?.pincode || '',
        profile_image: null,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(profileUpdateUrl);
    };

    // Auto-fill city/state based on pincode
    usePincodeAutofill({
        pincode: data.pincode,
        initialPincode: rider?.pincode,
        city: data.city,
        state: data.state,
        setData,
        setError,
        clearErrors
    });

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('profile_image', file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    /* Input class helper */
    const inputClass = (field, extra = '') =>
        `w-full rounded-lg border ${errors[field] ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none ${extra}`;

    /* Avatar image src */
    const avatarSrc = imagePreview || (user?.profile_image
        ? (user.profile_image.startsWith('http') ? user.profile_image : `/storage/${user.profile_image}`)
        : null);

    return (
        <div className="space-y-6">

            {/* TOP OVERVIEW CARD */}
            <div className="bg-white rounded-lg border border-slate-100 p-6 sm:p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        {/* Avatar with photo upload */}
                        <div className="relative group shrink-0">
                            {avatarSrc ? (
                                <img
                                    src={avatarSrc}
                                    alt="Profile"
                                    className="h-16 w-16 rounded-lg object-cover border border-slate-200 bg-white shadow-md shadow-primary/5"
                                />
                            ) : (
                                <div className="h-16 w-16 rounded-lg bg-gradient-to-br from-primary to-primary/80 text-white flex items-center justify-center font-extrabold text-xl shadow-lg shadow-primary/15">
                                    {user?.name ? user.name.substring(0, 2).toUpperCase() : 'RD'}
                                </div>
                            )}
                            <span
                                className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-white"
                                style={{ backgroundColor: statusConfig.dotColor }}
                            />
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute -bottom-1 -right-1 h-6 w-6 bg-white rounded-full border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-primary transition-colors cursor-pointer"
                                title="Change Profile Picture"
                            >
                                <Camera className="h-3 w-3" />
                            </button>
                            <input
                                type="file"
                                className="hidden"
                                ref={fileInputRef}
                                accept="image/*"
                                onChange={handleImageChange}
                            />
                        </div>
                        <div>
                            <h1 className="text-xl font-extrabold text-slate-800 tracking-tight capitalize">
                                {user?.name || 'Delivery Partner'}
                            </h1>
                            <p className="text-sm text-slate-400 font-medium mt-0.5">
                                Rider ID: #{rider?.id}
                            </p>
                            <div className="mt-2">
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusConfig.classes}`}>
                                    <StatusIcon className="h-3 w-3" />
                                    {statusConfig.label}
                                </span>
                            </div>
                            {errors.profile_image && (
                                <p className="text-[10px] text-rose-500 font-bold mt-1">{errors.profile_image}</p>
                            )}
                        </div>
                    </div>

                    {/* Quick stats */}
                    <div className="flex gap-4">
                        <div className="bg-slate-50 border border-slate-100/80 rounded-lg p-4 min-w-[120px] text-center">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                                Status
                            </span>
                            <span className="text-sm font-bold text-slate-700 block mt-1.5 capitalize">
                                {rider?.is_online ? '🟢 Online' : '⚫ Offline'}
                            </span>
                        </div>
                        <div className="bg-slate-50 border border-slate-100/80 rounded-lg p-4 min-w-[120px] text-center">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                                Member Since
                            </span>
                            <span className="text-sm font-bold text-slate-700 block mt-1.5">
                                {rider?.created_at ? new Date(rider.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* EDIT FORM */}
            <form onSubmit={handleSubmit} className="space-y-6">

                {/* PERSONAL DETAILS SECTION */}
                <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <User className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Personal Details</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Account information.</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Name */}
                            <div>
                                <label htmlFor="rp-name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Full Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="rp-name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. Rajesh Kumar"
                                    className={inputClass('name', 'capitalize')}
                                />
                                {errors.name && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.name}</p>
                                )}
                            </div>

                            {/* Email (read-only) */}
                            <div>
                                <label htmlFor="rp-email" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Email Address
                                </label>
                                <input
                                    id="rp-email"
                                    type="email"
                                    value={user?.email || ''}
                                    disabled
                                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 px-4 text-sm text-slate-500 cursor-not-allowed"
                                />
                            </div>
                        </div>

                        {/* Mobile */}
                        <div className="max-w-xs">
                            <label htmlFor="rp-mobile" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Mobile Number <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="rp-mobile"
                                type="text"
                                maxLength={10}
                                value={data.mobile}
                                onChange={(e) => setData('mobile', e.target.value)}
                                placeholder="e.g. 9876543210"
                                className={inputClass('mobile')}
                            />
                            {errors.mobile && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.mobile}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* VEHICLE & LICENSING SECTION */}
                <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <Bike className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Vehicle & Licensing</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Vehicle details and identity documents.</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Vehicle Type */}
                            <div>
                                <label htmlFor="rp-vehicle_type" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Vehicle Type <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    id="rp-vehicle_type"
                                    value={data.vehicle_type}
                                    onChange={(e) => setData('vehicle_type', e.target.value)}
                                    className={inputClass('vehicle_type', 'cursor-pointer capitalize')}
                                >
                                    <option value="bike">Bike</option>
                                    <option value="scooter">Scooter</option>
                                    <option value="cycle">Cycle</option>
                                </select>
                                {errors.vehicle_type && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.vehicle_type}</p>
                                )}
                            </div>

                            {/* Vehicle Number */}
                            <div>
                                <label htmlFor="rp-vehicle_number" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Vehicle Number
                                </label>
                                <input
                                    id="rp-vehicle_number"
                                    type="text"
                                    value={data.vehicle_number}
                                    onChange={(e) => setData('vehicle_number', e.target.value)}
                                    placeholder="e.g. RJ01AB1234"
                                    className={inputClass('vehicle_number', 'uppercase font-mono')}
                                />
                                {errors.vehicle_number && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.vehicle_number}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Driving License No */}
                            <div>
                                <label htmlFor="rp-driving_license_no" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Driving License No <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="rp-driving_license_no"
                                    type="text"
                                    value={data.driving_license_no}
                                    onChange={(e) => setData('driving_license_no', e.target.value)}
                                    placeholder="e.g. RJ0120210012345"
                                    className={inputClass('driving_license_no', 'uppercase font-mono')}
                                />
                                {errors.driving_license_no && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.driving_license_no}</p>
                                )}
                            </div>

                            {/* Aadhaar No */}
                            <div>
                                <label htmlFor="rp-aadhaar_no" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Aadhaar Card No <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="rp-aadhaar_no"
                                    type="text"
                                    maxLength={12}
                                    value={data.aadhaar_no}
                                    onChange={(e) => setData('aadhaar_no', e.target.value)}
                                    placeholder="e.g. 123456789012"
                                    className={inputClass('aadhaar_no', 'font-mono')}
                                />
                                {errors.aadhaar_no && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.aadhaar_no}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ADDRESS SECTION */}
                <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <MapPin className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Residential Address</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Address and service area pincode.</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 space-y-4">
                        {/* Address */}
                        <div>
                            <label htmlFor="rp-address" className="block text-xs font-bold text-slate-600 mb-1.5">
                                Full Address <span className="text-rose-500">*</span>
                            </label>
                            <input
                                id="rp-address"
                                type="text"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                placeholder="e.g. 123, Main Road, Near Bus Stand"
                                className={inputClass('address', 'capitalize')}
                            />
                            {errors.address && (
                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.address}</p>
                            )}
                        </div>

                        {/* Pincode, City, State Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {/* Pincode */}
                            <div>
                                <label htmlFor="rp-pincode" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Pincode <span className="text-primary font-extrabold">(Service Area)</span> <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="rp-pincode"
                                    type="text"
                                    maxLength={6}
                                    value={data.pincode}
                                    onChange={(e) => setData('pincode', e.target.value)}
                                    placeholder="e.g. 302001"
                                    className={inputClass('pincode', 'font-mono')}
                                />
                                {errors.pincode && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.pincode}</p>
                                )}
                            </div>

                            {/* City */}
                            <div>
                                <label htmlFor="rp-city" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    City <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="rp-city"
                                    type="text"
                                    value={data.city}
                                    onChange={(e) => setData('city', e.target.value)}
                                    placeholder="e.g. Jaipur"
                                    className={inputClass('city', 'capitalize')}
                                />
                                {errors.city && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.city}</p>
                                )}
                            </div>

                            {/* State */}
                            <div>
                                <label htmlFor="rp-state" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    State <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="rp-state"
                                    type="text"
                                    value={data.state}
                                    onChange={(e) => setData('state', e.target.value)}
                                    placeholder="e.g. Rajasthan"
                                    className={inputClass('state', 'capitalize')}
                                />
                                {errors.state && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.state}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* VERIFICATION DOCUMENTS (READ-ONLY) */}
                <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <FileText className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Verification Documents</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Uploaded during registration. Cannot be changed here.</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                                { title: 'Driving License Front', path: rider?.dl_photo_front },
                                { title: 'Driving License Back', path: rider?.dl_photo_back },
                                { title: 'Aadhaar Card Front', path: rider?.aadhaar_photo_front },
                                { title: 'Aadhaar Card Back', path: rider?.aadhaar_photo_back },
                            ].map((doc) => (
                                <div key={doc.title} className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-sm transition-all">
                                    <div className="p-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-700">{doc.title}</span>
                                        {doc.path && (
                                            <a href={doc.path} target="_blank" rel="noopener noreferrer"
                                               className="text-xs text-primary hover:text-primary/80 font-semibold flex items-center gap-1">
                                                <ExternalLink className="h-3 w-3" /><span>View</span>
                                            </a>
                                        )}
                                    </div>
                                    <div className="aspect-[4/3] flex items-center justify-center bg-slate-200/60 relative group">
                                        {doc.path ? (
                                            <>
                                                <img src={doc.path} alt={doc.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <a href={doc.path} target="_blank" rel="noopener noreferrer"
                                                       className="p-2 rounded-full bg-white text-slate-800 shadow-lg cursor-pointer">
                                                        <Eye className="h-4 w-4" />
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
                            ))}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-3">
                            Documents are uploaded during registration and cannot be modified here. Contact admin support to update documents.
                        </p>
                    </div>
                </div>

                {/* SAVE BUTTON */}
                <div className="flex items-center justify-end gap-3 pt-2">
                    <ActionButton
                        type="submit"
                        disabled={processing}
                        loading={processing}
                        variant="primary"
                        icon={Save}
                        className="px-6"
                    >
                        Save Changes
                    </ActionButton>
                </div>
            </form>
        </div>
    );
}
