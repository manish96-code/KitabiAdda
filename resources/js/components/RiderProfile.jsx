import React, { useState, useRef } from 'react';
import { useForm } from '@inertiajs/react';
import {
    User, Bike, MapPin, FileText,
    ShieldCheck, Clock, Ban,
    ExternalLink, Eye, Pencil, X, Save, Loader2, Camera,
} from 'lucide-react';
import usePincodeAutofill from '@/hooks/usePincodeAutofill';


const inputCls = (error) =>
    `w-full rounded-lg border ${error ? 'border-rose-400 bg-rose-50' : 'border-slate-200 bg-slate-50'} px-2.5 py-1.5 text-xs text-slate-800 font-semibold focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all`;

/* Generic text/input field */
const Field = ({ label, viewValue, field, data, setData, errors, isEditing, mono = false, extraProps = {} }) => (
    <div>
        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-0.5">{label}</span>
        {isEditing && field ? (
            <>
                <input
                    value={data[field]}
                    onChange={e => setData(field, e.target.value)}
                    className={inputCls(errors[field])}
                    {...extraProps}
                />
                {errors[field] && <p className="text-[10px] text-rose-500 mt-0.5">{errors[field]}</p>}
            </>
        ) : (
            <span className={`text-xs font-semibold text-slate-700 block ${mono ? 'font-mono uppercase' : 'capitalize'}`}>
                {viewValue || '—'}
            </span>
        )}
    </div>
);

/* Vehicle type — uses select in edit mode */
const VehicleTypeField = ({ data, setData, errors, isEditing, viewValue }) => (
    <div>
        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-0.5">Vehicle Type</span>
        {isEditing ? (
            <>
                <select
                    value={data.vehicle_type}
                    onChange={e => setData('vehicle_type', e.target.value)}
                    className={inputCls(errors.vehicle_type)}
                >
                    <option value="bike">Bike</option>
                    <option value="scooter">Scooter</option>
                    <option value="cycle">Cycle</option>
                </select>
                {errors.vehicle_type && <p className="text-[10px] text-rose-500 mt-0.5">{errors.vehicle_type}</p>}
            </>
        ) : (
            <span className="text-xs font-semibold text-slate-700 capitalize block">{viewValue || '—'}</span>
        )}
    </div>
);

/* Pincode with "(Service Area)" hint */
const PincodeField = ({ data, setData, errors, isEditing, viewValue }) => (
    <div>
        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-0.5">
            Pincode {isEditing && <span className="text-primary normal-case font-extrabold">(Service Area)</span>}
        </span>
        {isEditing ? (
            <>
                <input
                    value={data.pincode}
                    onChange={e => setData('pincode', e.target.value)}
                    className={inputCls(errors.pincode)}
                    maxLength={6}
                />
                {errors.pincode && <p className="text-[10px] text-rose-500 mt-0.5">{errors.pincode}</p>}
            </>
        ) : (
            <span className="text-xs font-semibold text-slate-700 font-mono block">{viewValue || '—'}</span>
        )}
    </div>
);

/* Section card wrapper */
const SectionCard = ({ icon: Icon, title, subtitle, children, span2 = false }) => (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden ${span2 ? 'md:col-span-2' : ''}`}>
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
            <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <Icon className="h-4.5 w-4.5 text-primary" />
                </div>
                <div>
                    <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">{title}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">{subtitle}</p>
                </div>
            </div>
        </div>
        <div className="p-6">{children}</div>
    </div>
);

/* Document image card */
const DocCard = ({ title, path }) => (
    <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-sm transition-all">
        <div className="p-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">{title}</span>
            {path && (
                <a href={path} target="_blank" rel="noopener noreferrer"
                   className="text-xs text-primary hover:text-primary/80 font-semibold flex items-center gap-1">
                    <ExternalLink className="h-3 w-3" /><span>View Full</span>
                </a>
            )}
        </div>
        <div className="aspect-[4/3] flex items-center justify-center bg-slate-200/60 relative group">
            {path ? (
                <>
                    <img src={path} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <a href={path} target="_blank" rel="noopener noreferrer"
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
);

const RiderProfile = ({ rider, user, updateRoute = null, routeParams = null }) => {
    const statusConfigs = {
        approved:  { label: 'Verified & Approved',  icon: ShieldCheck, classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200/50', dot: '#10b981' },
        pending:   { label: 'Pending Verification', icon: Clock,       classes: 'bg-amber-50  text-amber-700  border border-amber-200/50',  dot: '#f59e0b' },
        suspended: { label: 'Account Suspended',    icon: Ban,         classes: 'bg-rose-50   text-rose-700   border border-rose-200/50',   dot: '#ef4444' },
    };
    const sc     = statusConfigs[rider?.status] || statusConfigs.pending;
    const SCIcon = sc.icon;

    const fileInputRef = useRef(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    
    const { data, setData, post, processing, errors, reset, setError, clearErrors } = useForm({
        _method:            'put',
        name:               user?.name               || '',
        mobile:             user?.mobile             || '',
        vehicle_type:       rider?.vehicle_type       || 'bike',
        vehicle_number:     rider?.vehicle_number     || '',
        driving_license_no: rider?.driving_license_no || '',
        aadhaar_no:         rider?.aadhaar_no         || '',
        address:            rider?.address            || '',
        city:               rider?.city               || '',
        state:              rider?.state              || '',
        pincode:            rider?.pincode            || '',
        profile_image:      null,
    });

    // Auto-fill city/state based on pincode input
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

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = routeParams ? route(updateRoute, routeParams) : route(updateRoute);
        post(url, {
            preserveScroll: true,
            onSuccess: () => {
                setIsEditing(false);
                setImagePreview(null);
            }
        });
    };

    /* Shared props passed to every field */
    const fieldProps = { data, setData, errors, isEditing };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">

            {/* ── HEADER CARD ── */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="relative group shrink-0">
                            {imagePreview || user?.profile_image ? (
                                <img
                                    src={imagePreview || (user.profile_image.startsWith('http') ? user.profile_image : `/storage/${user.profile_image}`)}
                                    alt="Profile"
                                    className="h-16 w-16 rounded-2xl object-cover border border-slate-200 bg-white shadow-md shadow-primary/5"
                                />
                            ) : (
                                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-white flex items-center justify-center font-extrabold text-xl shadow-lg shadow-primary/15">
                                    {user?.name ? user.name.substring(0, 2).toUpperCase() : 'RD'}
                                </div>
                            )}
                            <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-white"
                                  style={{ backgroundColor: sc.dot }} />
                            
                            {updateRoute && isEditing && (
                                <>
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
                                </>
                            )}
                        </div>
                        <div>
                            <h2 className="text-xl font-extrabold text-slate-800 tracking-tight capitalize">
                                {isEditing ? data.name || 'Delivery Partner' : user?.name || 'Delivery Partner'}
                            </h2>
                            <p className="text-sm text-slate-400 font-medium mt-0.5">Rider Profile ID: #{rider?.id}</p>
                            {errors.profile_image && (
                                <p className="text-[10px] text-rose-500 font-bold mt-1 bg-rose-50 px-2 py-0.5 rounded border border-rose-100 w-fit">
                                    {errors.profile_image}
                                </p>
                            )}
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mt-2 ${sc.classes}`}>
                                <SCIcon className="h-3 w-3" />{sc.label}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 min-w-[150px] text-center">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Registered On</span>
                            <span className="text-sm font-bold text-slate-700 block mt-1.5">
                                {rider?.created_at ? new Date(rider.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                            </span>
                        </div>

                        {updateRoute && !isEditing && (
                            <button type="button" onClick={() => setIsEditing(true)}
                                className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-primary/90 transition-all shadow-sm shrink-0">
                                <Pencil className="h-3.5 w-3.5" /> Edit Profile
                            </button>
                        )}
                        {updateRoute && isEditing && (
                            <div className="flex gap-2">
                                <button type="button" onClick={() => { setIsEditing(false); reset(); setImagePreview(null); }}
                                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">
                                    <X className="h-3.5 w-3.5" /> Cancel
                                </button>
                                <button type="submit" disabled={processing}
                                    className="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2.5 text-xs font-bold text-white hover:bg-primary/90 transition-all shadow-sm disabled:opacity-60">
                                    {processing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                                    {processing ? 'Saving…' : 'Save'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ── DETAIL CARDS ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* 1. Personal */}
                <SectionCard icon={User} title="Account Details" subtitle="Personal information from sign up.">
                    <div className="space-y-4">
                        <Field {...fieldProps} label="Full Name"     field="name"   viewValue={user?.name} />
                        <Field {...fieldProps} label="Email Address" field={null}   viewValue={user?.email} />
                        <Field {...fieldProps} label="Mobile Number" field="mobile" viewValue={user?.mobile} mono />
                    </div>
                </SectionCard>

                {/* 2. Vehicle */}
                <SectionCard icon={Bike} title="Vehicle & Licensing" subtitle="Documents and logistics data.">
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <VehicleTypeField {...fieldProps} viewValue={rider?.vehicle_type} />
                            <Field {...fieldProps} label="Vehicle Number"     field="vehicle_number"     viewValue={rider?.vehicle_number}     mono extraProps={{ placeholder: 'e.g. RJ01AB1234' }} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Field {...fieldProps} label="Driving License No" field="driving_license_no" viewValue={rider?.driving_license_no} mono />
                            <Field {...fieldProps} label="Aadhaar Card No"    field="aadhaar_no"         viewValue={rider?.aadhaar_no}         mono extraProps={{ maxLength: 12 }} />
                        </div>
                    </div>
                </SectionCard>

                {/* 3. Address */}
                <SectionCard icon={MapPin} title="Residential Address" subtitle="Address proof and service area pincode." span2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="sm:col-span-2">
                            <Field {...fieldProps} label="Street Address" field="address" viewValue={rider?.address} />
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-1 gap-4 sm:gap-3">
                            <Field {...fieldProps} label="City"  field="city"  viewValue={rider?.city} />
                            <Field {...fieldProps} label="State" field="state" viewValue={rider?.state} />
                            <PincodeField {...fieldProps} viewValue={rider?.pincode} />
                        </div>
                    </div>
                </SectionCard>

                {/* 4. Documents — always view-only */}
                <SectionCard icon={FileText} title="Verification Documents" subtitle="Official uploads for drivers license and identity cards." span2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <DocCard title="Driving License Front" path={rider?.dl_photo_front} />
                        <DocCard title="Driving License Back"  path={rider?.dl_photo_back} />
                        <DocCard title="Aadhaar Card Front"    path={rider?.aadhaar_photo_front} />
                        <DocCard title="Aadhaar Card Back"     path={rider?.aadhaar_photo_back} />
                    </div>
                </SectionCard>
            </div>
        </form>
    );
};

export default RiderProfile;
