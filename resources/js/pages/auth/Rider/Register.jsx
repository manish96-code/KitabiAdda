import { useState, useEffect } from 'react';
import { Link, useForm, Head, usePage } from '@inertiajs/react';
import { Bike, User, Mail, Lock, Eye, EyeOff, Phone, ArrowRight, MapPin, FileText, ArrowLeft, CheckCircle2, Car, Package, Clock, Star } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import usePincodeAutofill from '@/hooks/usePincodeAutofill';

export default function Register({ step = 1, user = null, rider = null }) {
    const { appName } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);
    const [currentStep, setCurrentStep] = useState(step);

    const { data, setData, post, processing, errors, clearErrors, setError } = useForm({
        step: step,
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.mobile || '',
        password: '',
        password_confirmation: '',
        vehicle_type: rider?.vehicle_type || '',
        vehicle_number: rider?.vehicle_number || '',
        driving_license_no: rider?.driving_license_no || '',
        aadhaar_no: rider?.aadhaar_no || '',
        dl_photo_front: null,
        dl_photo_back: null,
        aadhaar_photo_front: null,
        aadhaar_photo_back: null,
        address: rider?.address || '',
        city: rider?.city || '',
        state: rider?.state || '',
        pincode: rider?.pincode || '',
    });

    useEffect(() => {
        setCurrentStep(step);
        setData('step', step);
    }, [step]);

    const handleNextStep = () => {
        if (user) {
            setCurrentStep(2);
            return;
        }
        clearErrors();
        data.step = 1;
        post(route('rider.register.save'), {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleStep2Next = () => {
        clearErrors();
        data.step = 2;
        post(route('rider.register.save'), {
            preserveState: true,
            preserveScroll: true,
            forceFormData: true,
        });
    };

    const handleSubmit = (e) => {
        e?.preventDefault();
        clearErrors();
        data.step = 3;
        post(route('rider.register.save'), {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Auto-fill city/state based on pincode
    usePincodeAutofill({
        pincode: data.pincode,
        city: data.city,
        state: data.state,
        setData,
        setError,
        clearErrors
    });

    // File upload helper component
    const FileUploadField = ({ id, label, field, accept = ".pdf,image/png,image/jpeg,image/jpg" }) => {
        const hasExisting = rider && rider[field];
        return (
            <div className="space-y-1.5">
                <label htmlFor={id} className="text-[10px] font-bold uppercase tracking-wider text-secondary block">
                    {label}
                </label>
                <div className="relative group">
                    <div className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all duration-200 relative ${
                        (data[field] || hasExisting)
                            ? 'border-emerald-500 bg-emerald-50/20'
                            : errors[field]
                                ? 'border-red-400 bg-red-50/20'
                                : 'border-slate-300 hover:border-primary/80 bg-slate-50/50 hover:bg-white'
                    }`}>
                        <input
                            id={id}
                            type="file"
                            accept={accept}
                            onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                    if (file.size > 2 * 1024 * 1024) {
                                        toast.error('File size cannot exceed 2MB.');
                                        return;
                                    }
                                    setData(field, file);
                                    clearErrors(field);
                                }
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        {(data[field] || hasExisting) ? (
                            <div className="flex flex-col items-center justify-center space-y-0.5">
                                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                                <span className="text-[11px] font-semibold text-slate-800 break-all max-w-[200px] block truncate">
                                    {data[field] ? data[field].name : 'Document Uploaded'}
                                </span>
                                <span className="text-[9px] text-emerald-600">
                                    {data[field] ? `${(data[field].size / (1024 * 1024)).toFixed(2)} MB • Selected` : 'Existing Document'}
                                </span>
                                {data[field] && (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setData(field, null);
                                        }}
                                        className="text-[10px] text-red-500 hover:text-red-700 font-bold underline mt-0.5 relative z-20 cursor-pointer"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center space-y-0.5">
                                <FileText className="h-6 w-6 text-slate-400 group-hover:text-primary/80 transition-colors" />
                                <span className="text-[11px] font-bold text-slate-700">
                                    Click to upload
                                </span>
                                <span className="text-[9px] text-slate-400">
                                    PDF, PNG, JPG (Max 2MB)
                                </span>
                            </div>
                        )}
                    </div>
                </div>
                {errors[field] && (
                    <p className="text-xs text-red-600 font-semibold">{errors[field]}</p>
                )}
            </div>
        );
    };


    return (
        <>
            <Head title="Rider Create Account" />

            {/* Toast notifications */}
            <Toaster
                position="bottom-right"
                toastOptions={{
                    style: {
                        fontSize: '12px',
                        fontWeight: '500',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0',
                        background: '#fff',
                        color: '#0f172a',
                    },
                }}
            />

            <div className="theme-rider min-h-screen bg-slate-50 flex">

                {/* ── Left Panel: Dark image-based rider atmosphere ── */}
                <div className="relative hidden lg:flex lg:w-5/12 xl:w-1/2 flex-col justify-between p-12 bg-[url('/images/auth_bg.png')] bg-cover bg-center overflow-hidden">
                    
                    {/* Warm dark gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-orange-950/60 to-slate-900/50 backdrop-blur-[2px] z-0" />

                    {/* Header Logo */}
                    <Link href={route('home')} className="relative flex items-center gap-2.5 w-fit z-10 hover:opacity-90 transition-opacity cursor-pointer">
                        <div className="rounded-lg bg-orange-500 p-2 text-white">
                            <Bike className="h-5 w-5" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">
                            {appName === 'KitabiAdda' ? (
                                <>
                                    Kitabi<span className="font-semibold text-orange-400">Adda</span>
                                    <span className="text-[10px] ml-2 px-2 py-0.5 rounded bg-white/10 text-orange-300 font-bold border border-white/10 uppercase tracking-wider">Rider</span>
                                </>
                            ) : `${appName} Rider`}
                        </span>
                    </Link>

                    {/* Middle: Headline */}
                    <div className="relative z-10 space-y-4 my-auto max-w-lg">
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-orange-400">
                            Join Our Delivery Network
                        </p>
                        <h1 className="text-4xl sm:text-5xl font-extrabold leading-[1.1] text-white tracking-tight">
                            Start earning by delivering books today.
                        </h1>
                        <p className="text-sm leading-relaxed text-slate-300/80 font-medium max-w-md pt-1">
                            Create your rider account, get approved, and start delivering books across the city. Flexible hours, great earnings.
                        </p>
                    </div>

                    {/* Bottom: Benefits */}
                    <div className="relative z-10 flex gap-10">
                        <div className="flex items-center gap-2.5">
                            <div className="h-9 w-9 rounded-lg bg-white/10 flex items-center justify-center">
                                <Package className="h-4 w-4 text-orange-400" />
                            </div>
                            <div>
                                <p className="text-lg font-extrabold text-white leading-none">₹25K+</p>
                                <p className="text-[10px] text-slate-400 font-medium mt-0.5">Avg Monthly</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <div className="h-9 w-9 rounded-lg bg-white/10 flex items-center justify-center">
                                <Clock className="h-4 w-4 text-orange-400" />
                            </div>
                            <div>
                                <p className="text-lg font-extrabold text-white leading-none">Flexible</p>
                                <p className="text-[10px] text-slate-400 font-medium mt-0.5">Work Hours</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <div className="h-9 w-9 rounded-lg bg-white/10 flex items-center justify-center">
                                <Star className="h-4 w-4 text-orange-400" />
                            </div>
                            <div>
                                <p className="text-lg font-extrabold text-white leading-none">Weekly</p>
                                <p className="text-[10px] text-slate-400 font-medium mt-0.5">Payouts</p>
                            </div>
                        </div>
                    </div>

                </div>

                {/* ── Right Panel: Form container ── */}
                <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10 lg:px-16">

                    {/* Mobile logo */}
                    <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
                        <Link href={route('home')} className="flex items-center gap-2.5 cursor-pointer">
                            <div className="rounded-lg bg-orange-500 p-2 text-white">
                                <Bike className="h-4.5 w-4.5" />
                            </div>
                            <span className="text-lg font-bold tracking-tight text-foreground">
                                {appName === 'KitabiAdda' ? (
                                    <>
                                        Kitabi<span className="font-semibold text-primary">Adda</span> <span className="text-xs font-normal text-secondary">Rider</span>
                                    </>
                                ) : `${appName} Rider`}
                            </span>
                        </Link>
                    </div>

                    {/* Elevated Form Card */}
                    <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-lg p-8 sm:p-10">

                        {/* Form Header */}
                        <div className="mb-6 text-left">
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                                Create rider account
                            </h2>
                            <p className="mt-2 text-xs sm:text-sm text-secondary">
                                Already registered as rider?{' '}
                                <Link
                                    href={route('login')}
                                    className="font-semibold text-primary hover:underline transition-all cursor-pointer"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </div>

                        {/* Stepper Progress Header — 3 Steps */}
                        <div className="mb-8">
                            <div className="flex items-center justify-between relative">
                                {/* Progress Line */}
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-slate-100 w-full rounded-full z-0">
                                    <div 
                                        className="absolute left-0 top-0 h-full bg-primary rounded-full transition-all duration-500 ease-out"
                                        style={{ width: currentStep === 1 ? '15%' : currentStep === 2 ? '55%' : '100%' }}
                                    />
                                </div>
                                
                                {/* Step 1 Circle */}
                                <div className="relative z-10 flex flex-col items-center">
                                    <button 
                                        type="button"
                                        onClick={() => currentStep > 1 && setCurrentStep(1)}
                                        disabled={currentStep === 1}
                                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                                            currentStep === 1 
                                                ? 'bg-primary text-white ring-4 ring-primary/20 shadow-md shadow-primary/20' 
                                                : 'bg-emerald-500 text-white cursor-pointer hover:bg-emerald-600'
                                        }`}
                                    >
                                        {currentStep > 1 ? <CheckCircle2 className="h-5 w-5" /> : '1'}
                                    </button>
                                    <span className={`text-[9px] font-bold uppercase tracking-wider mt-2 transition-colors duration-300 ${
                                        currentStep === 1 ? 'text-primary' : 'text-emerald-500'
                                    }`}>
                                        Personal
                                    </span>
                                </div>

                                {/* Step 2 Circle */}
                                <div className="relative z-10 flex flex-col items-center">
                                    <button 
                                        type="button"
                                        onClick={() => {
                                            if (currentStep === 1) handleNextStep();
                                            else if (currentStep === 3) setCurrentStep(2);
                                        }}
                                        disabled={currentStep === 2}
                                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                                            currentStep === 2 
                                                ? 'bg-primary text-white ring-4 ring-primary/20 shadow-md shadow-primary/20' 
                                                : currentStep > 2
                                                    ? 'bg-emerald-500 text-white cursor-pointer hover:bg-emerald-600'
                                                    : 'bg-slate-200 text-slate-500 cursor-pointer hover:bg-slate-300'
                                        }`}
                                    >
                                        {currentStep > 2 ? <CheckCircle2 className="h-5 w-5" /> : '2'}
                                    </button>
                                    <span className={`text-[9px] font-bold uppercase tracking-wider mt-2 transition-colors duration-300 ${
                                        currentStep === 2 ? 'text-primary' : currentStep > 2 ? 'text-emerald-500' : 'text-slate-400'
                                    }`}>
                                        Vehicle & Docs
                                    </span>
                                </div>

                                {/* Step 3 Circle */}
                                <div className="relative z-10 flex flex-col items-center">
                                    <button 
                                        type="button"
                                        onClick={() => {
                                            if (currentStep === 2) handleStep2Next();
                                        }}
                                        disabled={currentStep === 3 || currentStep < 2}
                                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                                            currentStep === 3 
                                                ? 'bg-primary text-white ring-4 ring-primary/20 shadow-md shadow-primary/20' 
                                                : 'bg-slate-200 text-slate-500 cursor-pointer hover:bg-slate-300'
                                        }`}
                                    >
                                        3
                                    </button>
                                    <span className={`text-[9px] font-bold uppercase tracking-wider mt-2 transition-colors duration-300 ${
                                        currentStep === 3 ? 'text-primary' : 'text-slate-400'
                                    }`}>
                                        Address
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Main Registration Form */}
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                if (currentStep === 1) {
                                    handleNextStep();
                                } else if (currentStep === 2) {
                                    handleStep2Next();
                                } else {
                                    handleSubmit(e);
                                }
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    if (e.target.tagName === 'TEXTAREA') return;
                                    e.preventDefault();
                                    if (currentStep === 1) {
                                        handleNextStep();
                                    } else if (currentStep === 2) {
                                        handleStep2Next();
                                    } else {
                                        handleSubmit(e);
                                    }
                                }
                            }}
                            className="space-y-4"
                        >
                            {/* ── STEP 1: Personal Information ── */}
                            {currentStep === 1 && (
                                <div className="space-y-4 transition-all duration-300 ease-in-out">
                                    {/* Full Name */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="rider-name" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Full Name
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <User className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="rider-name"
                                                type="text"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                placeholder="Enter your full name"
                                                autoComplete="name"
                                                disabled={user !== null}
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white capitalize ${
                                                    user ? 'opacity-70 bg-slate-50 cursor-not-allowed' : ''
                                                } ${
                                                    errors.name ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {errors.name && (
                                            <p className="text-xs text-red-600 font-semibold">{errors.name}</p>
                                        )}
                                    </div>

                                    {/* Email Address */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="rider-email" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Email Address
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <Mail className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="rider-email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                placeholder="rider@example.com"
                                                autoComplete="email"
                                                disabled={user !== null}
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                    user ? 'opacity-70 bg-slate-50 cursor-not-allowed' : ''
                                                } ${
                                                    errors.email ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {errors.email && (
                                            <p className="text-xs text-red-600 font-semibold">{errors.email}</p>
                                        )}
                                    </div>

                                    {/* Phone Number */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="rider-phone" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Mobile Number
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <Phone className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="rider-phone"
                                                type="tel"
                                                value={data.phone}
                                                onChange={(e) => {
                                                    const val = e.target.value.replace(/\D/g, '');
                                                    if (val.length <= 10) {
                                                        setData('phone', val);
                                                    }
                                                }}
                                                placeholder="10-digit mobile number"
                                                autoComplete="tel"
                                                disabled={user !== null}
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                    user ? 'opacity-70 bg-slate-50 cursor-not-allowed' : ''
                                                } ${
                                                    errors.phone ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {errors.phone && (
                                            <p className="text-xs text-red-600 font-semibold">{errors.phone}</p>
                                        )}
                                    </div>

                                    {/* Password */}
                                    {!user && (
                                        <>
                                            <div className="space-y-1.5">
                                                <label htmlFor="rider-password" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                                    Password
                                                </label>
                                                <div className="relative group">
                                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                        <Lock className="h-4.5 w-4.5" />
                                                    </span>
                                                    <input
                                                        id="rider-password"
                                                        type={showPassword ? 'text' : 'password'}
                                                        value={data.password}
                                                        onChange={(e) => setData('password', e.target.value)}
                                                        placeholder="Min. 6 characters"
                                                        className={`w-full rounded-lg border py-2.5 pr-11 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                            errors.password ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                        }`}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-secondary transition-colors cursor-pointer"
                                                        tabIndex={-1}
                                                        aria-label="Toggle password visibility"
                                                    >
                                                        {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                                                    </button>
                                                </div>
                                                {errors.password && (
                                                    <p className="text-xs text-red-600 font-semibold">{errors.password}</p>
                                                )}
                                            </div>

                                            <div className="space-y-1.5">
                                                <label htmlFor="rider-password-confirmation" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                                    Confirm Password
                                                </label>
                                                <div className="relative group">
                                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                        <Lock className="h-4.5 w-4.5" />
                                                    </span>
                                                    <input
                                                        id="rider-password-confirmation"
                                                        type={showPassword ? 'text' : 'password'}
                                                        value={data.password_confirmation}
                                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                                        placeholder="Confirm your password"
                                                        className={`w-full rounded-lg border py-2.5 pr-11 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                            errors.password_confirmation ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                        }`}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-secondary transition-colors cursor-pointer"
                                                        tabIndex={-1}
                                                        aria-label="Toggle password visibility"
                                                    >
                                                        {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                                                    </button>
                                                </div>
                                                {errors.password_confirmation && (
                                                    <p className="text-xs text-red-600 font-semibold">{errors.password_confirmation}</p>
                                                )}
                                            </div>
                                        </>
                                    )}

                                    {/* Next Button */}
                                    <button
                                        type="button"
                                        onClick={handleNextStep}
                                        className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-lg bg-primary py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/90 hover:shadow-primary/30 transition-all cursor-pointer"
                                    >
                                        Continue to Vehicle Details
                                        <ArrowRight className="h-4.5 w-4.5" />
                                    </button>
                                </div>
                            )}

                            {/* ── STEP 2: Vehicle & Document Details ── */}
                            {currentStep === 2 && (
                                <div className="space-y-4 transition-all duration-300 ease-in-out">
                                    {/* Vehicle Type */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="rider-vehicle-type" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Vehicle Type
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <Car className="h-4.5 w-4.5" />
                                            </span>
                                            <select
                                                id="rider-vehicle-type"
                                                value={data.vehicle_type}
                                                onChange={(e) => { setData('vehicle_type', e.target.value); clearErrors('vehicle_type'); }}
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground transition-all focus:ring-4 focus:outline-none bg-white appearance-none cursor-pointer ${
                                                    !data.vehicle_type ? 'text-slate-400' : ''
                                                } ${
                                                    errors.vehicle_type ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            >
                                                <option value="">Select vehicle type</option>
                                                <option value="bike">🏍️ Bike</option>
                                                <option value="scooter">🛵 Scooter</option>
                                                <option value="cycle">🚲 Cycle</option>
                                            </select>
                                        </div>
                                        {errors.vehicle_type && (
                                            <p className="text-xs text-red-600 font-semibold">{errors.vehicle_type}</p>
                                        )}
                                    </div>

                                    {/* Vehicle Number */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="rider-vehicle-number" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Vehicle Number <span className="text-slate-400 normal-case">(optional for cycle)</span>
                                        </label>
                                        <input
                                            id="rider-vehicle-number"
                                            type="text"
                                            value={data.vehicle_number}
                                            onChange={(e) => setData('vehicle_number', e.target.value.toUpperCase())}
                                            placeholder="e.g. MH01AB1234"
                                            className="w-full rounded-lg border border-slate-200 py-2.5 px-3.5 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white focus:border-primary focus:ring-primary/10"
                                        />
                                        {errors.vehicle_number && (
                                            <p className="text-xs text-red-600 font-semibold">{errors.vehicle_number}</p>
                                        )}
                                    </div>

                                    {/* Driving License Number */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="rider-dl-no" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Driving License No.
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <FileText className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="rider-dl-no"
                                                type="text"
                                                value={data.driving_license_no}
                                                onChange={(e) => { setData('driving_license_no', e.target.value.toUpperCase()); clearErrors('driving_license_no'); }}
                                                placeholder="e.g. MH1220190012345"
                                                maxLength={20}
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                    errors.driving_license_no ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {errors.driving_license_no && (
                                            <p className="text-xs text-red-600 font-semibold">{errors.driving_license_no}</p>
                                        )}
                                    </div>

                                    {/* Aadhaar Number */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="rider-aadhaar-no" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Aadhaar Number (12 digits)
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <FileText className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="rider-aadhaar-no"
                                                type="text"
                                                value={data.aadhaar_no}
                                                onChange={(e) => {
                                                    const val = e.target.value.replace(/\D/g, '');
                                                    if (val.length <= 12) {
                                                        setData('aadhaar_no', val);
                                                        clearErrors('aadhaar_no');
                                                    }
                                                }}
                                                placeholder="Enter 12-digit Aadhaar number"
                                                maxLength={12}
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                    errors.aadhaar_no ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {errors.aadhaar_no && (
                                            <p className="text-xs text-red-600 font-semibold">{errors.aadhaar_no}</p>
                                        )}
                                    </div>

                                    {/* Document Uploads — 2x2 Grid */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <FileUploadField
                                            id="dl_photo_front_input"
                                            label="DL Front Photo"
                                            field="dl_photo_front"
                                        />
                                        <FileUploadField
                                            id="dl_photo_back_input"
                                            label="DL Back Photo"
                                            field="dl_photo_back"
                                        />
                                        <FileUploadField
                                            id="aadhaar_photo_front_input"
                                            label="Aadhaar Front"
                                            field="aadhaar_photo_front"
                                        />
                                        <FileUploadField
                                            id="aadhaar_photo_back_input"
                                            label="Aadhaar Back"
                                            field="aadhaar_photo_back"
                                        />
                                    </div>

                                    {/* Navigation Buttons */}
                                    <div className="flex flex-col sm:flex-row gap-3 mt-6">
                                        <button
                                            type="button"
                                            onClick={() => setCurrentStep(1)}
                                            className="flex flex-1 items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
                                        >
                                            <ArrowLeft className="h-4.5 w-4.5" />
                                            Back
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleStep2Next}
                                            className="flex flex-[2] items-center justify-center gap-2.5 rounded-lg bg-primary py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/90 hover:shadow-primary/30 transition-all cursor-pointer"
                                        >
                                            Continue to Address
                                            <ArrowRight className="h-4.5 w-4.5" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ── STEP 3: Address Details ── */}
                            {currentStep === 3 && (
                                <div className="space-y-4 transition-all duration-300 ease-in-out">
                                    {/* Address */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="rider-address" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Current Address (Street, Area)
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute left-3.5 top-3 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <MapPin className="h-4.5 w-4.5" />
                                            </span>
                                            <textarea
                                                id="rider-address"
                                                value={data.address}
                                                onChange={(e) => setData('address', e.target.value)}
                                                placeholder="e.g. Flat/House No., Street Address, Area"
                                                rows={2}
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none resize-none bg-white capitalize ${
                                                    errors.address ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {errors.address && (
                                            <p className="text-xs text-red-600 font-semibold">{errors.address}</p>
                                        )}
                                    </div>

                                    {/* Pincode */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="rider-pincode" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Pincode (6 digits)
                                        </label>
                                        <input
                                            id="rider-pincode"
                                            type="text"
                                            value={data.pincode}
                                            onChange={(e) => {
                                                const val = e.target.value.replace(/\D/g, '');
                                                if (val.length <= 6) {
                                                    setData('pincode', val);
                                                }
                                            }}
                                            placeholder="e.g. 400001"
                                            maxLength={6}
                                            className={`w-full rounded-lg border py-2.5 px-3.5 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                errors.pincode ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                            }`}
                                        />
                                        {errors.pincode && (
                                            <p className="text-xs text-red-600 font-semibold">{errors.pincode}</p>
                                        )}
                                    </div>

                                    {/* City and State Grid */}
                                    <div className="grid grid-cols-2 gap-3.5">
                                        {/* City */}
                                        <div className="space-y-1.5">
                                            <label htmlFor="rider-city" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                                City
                                            </label>
                                            <input
                                                id="rider-city"
                                                type="text"
                                                value={data.city}
                                                onChange={(e) => setData('city', e.target.value)}
                                                placeholder="e.g. Mumbai"
                                                className={`w-full rounded-lg border py-2.5 px-3.5 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white capitalize ${
                                                    errors.city ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                            {errors.city && (
                                                <p className="text-xs text-red-600 font-semibold">{errors.city}</p>
                                            )}
                                        </div>

                                        {/* State */}
                                        <div className="space-y-1.5">
                                            <label htmlFor="rider-state" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                                State
                                            </label>
                                            <input
                                                id="rider-state"
                                                type="text"
                                                value={data.state}
                                                onChange={(e) => setData('state', e.target.value)}
                                                placeholder="e.g. Maharashtra"
                                                className={`w-full rounded-lg border py-2.5 px-3.5 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white capitalize ${
                                                    errors.state ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                            {errors.state && (
                                                <p className="text-xs text-red-600 font-semibold">{errors.state}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Navigation Buttons */}
                                    <div className="flex flex-col sm:flex-row gap-3 mt-6">
                                        <button
                                            type="button"
                                            onClick={() => setCurrentStep(2)}
                                            className="flex flex-1 items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
                                        >
                                            <ArrowLeft className="h-4.5 w-4.5" />
                                            Back
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="flex flex-[2] items-center justify-center gap-2.5 rounded-lg bg-primary py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/90 hover:shadow-primary/30 transition-all disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                                        >
                                            {processing ? (
                                                <>
                                                    <svg className="h-4 w-4 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                                    </svg>
                                                    Registering...
                                                </>
                                            ) : (
                                                <>
                                                    Create Rider Account
                                                    <ArrowRight className="h-4.5 w-4.5" />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}

                        </form>

                        {/* Login link */}
                        <div className="mt-8 pt-6 border-t border-slate-100 text-center space-y-2">
                            <span className="text-xs text-secondary block">
                                Already have a rider account?{' '}
                                <Link
                                    href={route('login')}
                                    className="font-bold text-primary hover:underline cursor-pointer"
                                >
                                    Sign In
                                </Link>
                            </span>
                            <span className="text-xs text-secondary block">
                                Are you a seller?{' '}
                                <Link
                                    href={route('seller.register')}
                                    className="font-bold text-primary hover:underline cursor-pointer"
                                >
                                    Seller Registration
                                </Link>
                            </span>
                        </div>

                    </div>
                </div>

            </div>
        </>
    );
}
