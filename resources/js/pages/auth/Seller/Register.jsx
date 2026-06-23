import { useState, useEffect } from 'react';
import { Link, useForm, Head, usePage } from '@inertiajs/react';
import { Store, User, Mail, Lock, Eye, EyeOff, Phone, ArrowRight, MapPin, FileText, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import usePincodeAutofill from '@/hooks/usePincodeAutofill';

export default function Register() {
    const { appName } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const [localErrors, setLocalErrors] = useState({});

    const { data, setData, post, processing, errors, clearErrors, setError } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
        shop_name: '',
        gst_number: '',
        gst_photo: null,
        address: '',
        city: '',
        state: '',
        pincode: '',
    });

    useEffect(() => {
        // Automatically switch back to Step 1 if there are backend errors for Step 1 fields
        const step1Fields = ['name', 'email', 'phone', 'password', 'shop_name'];
        const hasStep1Errors = Object.keys(errors).some(key => step1Fields.includes(key));
        if (hasStep1Errors) {
            setCurrentStep(1);
        }
    }, [errors]);

    // Clear localError for a field when user starts typing
    const clearLocalError = (field) => {
        if (localErrors[field]) {
            setLocalErrors(prev => ({ ...prev, [field]: null }));
        }
    };

    const handleNextStep = () => {
        const errs = {};

        if (!data.name)       errs.name      = 'Merchant name is required.';
        if (!data.email)      errs.email     = 'Business email is required.';
        if (!data.shop_name)  errs.shop_name = 'Shop name is required.';

        if (!data.phone)                    errs.phone    = 'Mobile number is required.';
        else if (data.phone.length !== 10)  errs.phone    = 'Mobile number must be exactly 10 digits.';

        if (!data.password)                  errs.password = 'Password is required.';
        else if (data.password.length < 6)   errs.password = 'Password must be at least 6 characters.';
        else if (data.password.length > 16)  errs.password = 'Password cannot exceed 16 characters.';

        if (!data.password_confirmation) {
            errs.password_confirmation = 'Confirm password is required.';
        } else if (data.password !== data.password_confirmation) {
            errs.password_confirmation = 'Passwords do not match.';
        }

        if (Object.keys(errs).length > 0) {
            setLocalErrors(errs);
            return;
        }

        setLocalErrors({});
        setCurrentStep(2);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const errs = {};

        if (!data.gst_number)               errs.gst_number = 'GST number is required.';
        else if (data.gst_number.length !== 15) errs.gst_number = 'GST number must be exactly 15 characters.';

        if (!data.gst_photo) errs.gst_photo = 'Please upload your GST registration document.';

        if (!data.address)   errs.address   = 'Shop address is required.';
        if (!data.city)      errs.city      = 'City is required.';
        if (!data.state)     errs.state     = 'State is required.';

        if (!data.pincode)                   errs.pincode = 'Pincode is required.';
        else if (data.pincode.length !== 6)  errs.pincode = 'Pincode must be exactly 6 digits.';

        if (Object.keys(errs).length > 0) {
            setLocalErrors(errs);
            return;
        }

        setLocalErrors({});
        post(route('seller.register.save'), {
            forceFormData: true,
        });
    };

    // Auto-fill city/state based on pincode input
    usePincodeAutofill({
        pincode: data.pincode,
        city: data.city,
        state: data.state,
        setData,
        setError,
        clearErrors
    });


    return (
        <>
            <Head title="Seller Create Account" />

            {/* Toast notifications — required since this page has no AppLayout wrapper */}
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

            <div className="theme-seller min-h-screen bg-slate-50 flex">

                {/* ── Left Panel: Cozy bookstore atmosphere and reviews (Mindblowing Visuals) ── */}
                <div className="relative hidden lg:flex lg:w-5/12 xl:w-1/2 flex-col justify-between p-12 bg-[url('/images/auth_bg.png')] bg-cover bg-center overflow-hidden">
                    
                    {/* Dark gradient blur overlay for high contrast */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-primary/70 to-slate-900/40 backdrop-blur-[2px] z-0" />

                    {/* Header Logo */}
                    <Link href="/" className="relative flex items-center gap-2.5 w-fit z-10 hover:opacity-90 transition-opacity cursor-pointer">
                        <div className="rounded-lg bg-primary p-2 text-white shadow-lg shadow-primary/30">
                            <Store className="h-5 w-5" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">
                            {appName === 'KitabiAdda' ? (
                                <>
                                    Kitabi<span className="font-semibold text-primary/60">Adda</span> <span className="text-xs px-2 py-0.5 rounded bg-primary/80/20 text-white font-bold border border-primary/60/20">Seller</span>
                                </>
                            ) : `${appName} Seller`}
                        </span>
                    </Link>

                    {/* Middle: Clean Minimalist Heading */}
                    <div className="relative z-10 space-y-4 my-auto max-w-lg">
                        <p className="text-xs font-bold uppercase tracking-widest text-primary/60">
                            Join Our Seller Community
                        </p>
                        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight text-white tracking-tight">
                            Discover millions of readers, expand your store.
                        </h1>
                        <p className="text-sm leading-relaxed text-slate-300/90 font-medium max-w-md pt-2">
                            Create your seller account to list your books, manage custom orders, track earnings, and gain full control of your online bookstore dashboard.
                        </p>
                    </div>

                    {/* Bottom Space: Empty for ultra-clean look */}
                    <div className="relative z-10" />

                </div>

                {/* ── Right Panel: Form container ── */}
                <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10 lg:px-16">

                    {/* Mobile logo */}
                    <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
                        <Link href="/" className="flex items-center gap-2.5 cursor-pointer">
                            <div className="rounded-lg bg-primary p-2 text-white shadow-md shadow-primary/20">
                                <Store className="h-4.5 w-4.5" />
                            </div>
                            <span className="text-lg font-bold tracking-tight text-foreground">
                                {appName === 'KitabiAdda' ? (
                                    <>
                                        Kitabi<span className="font-semibold text-primary">Adda</span> <span className="text-xs font-normal text-secondary">Seller</span>
                                    </>
                                ) : `${appName} Seller`}
                            </span>
                        </Link>
                    </div>

                    {/* Elevated Form Card */}
                    <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-lg p-8 sm:p-10 transition-all duration-300">

                        {/* Form Header */}
                        <div className="mb-6 text-left">
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                                Create seller account
                            </h2>
                            <p className="mt-2 text-xs sm:text-sm text-secondary">
                                Already registered as seller?{' '}
                                <Link
                                    href={route('login')}
                                    className="font-semibold text-primary hover:underline transition-all cursor-pointer"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </div>

                        {/* Stepper Progress Header */}
                        <div className="mb-8">
                            <div className="flex items-center justify-between relative">
                                {/* Progress Line */}
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-slate-100 w-full rounded-full z-0">
                                    <div 
                                        className="absolute left-0 top-0 h-full bg-primary rounded-full transition-all duration-500 ease-out"
                                        style={{ width: currentStep === 1 ? '30%' : '100%' }}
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
                                    <span className={`text-[10px] font-bold uppercase tracking-wider mt-2 transition-colors duration-300 ${
                                        currentStep === 1 ? 'text-primary' : 'text-emerald-500'
                                    }`}>
                                        Profile Info
                                    </span>
                                </div>

                                {/* Step 2 Circle */}
                                <div className="relative z-10 flex flex-col items-center">
                                    <button 
                                        type="button"
                                        onClick={() => currentStep === 1 && handleNextStep()}
                                        disabled={currentStep === 2}
                                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                                            currentStep === 2 
                                                ? 'bg-primary text-white ring-4 ring-primary/20 shadow-md shadow-primary/20' 
                                                : 'bg-slate-200 text-slate-500 cursor-pointer hover:bg-slate-300'
                                        }`}
                                    >
                                        2
                                    </button>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider mt-2 transition-colors duration-300 ${
                                        currentStep === 2 ? 'text-primary' : 'text-slate-400'
                                    }`}>
                                        Business Details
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
                                } else {
                                    handleSubmit(e);
                                }
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    if (e.target.tagName === 'TEXTAREA') {
                                        return; // Allow new lines in address textarea
                                    }
                                    e.preventDefault();
                                    if (currentStep === 1) {
                                        handleNextStep();
                                    } else {
                                        handleSubmit(e);
                                    }
                                }
                            }}
                            className="space-y-4"
                        >

                            {/* ── STEP 1: Profile Information ── */}
                            {currentStep === 1 && (
                                <div className="space-y-4 transition-all duration-300 ease-in-out">
                                    {/* Full Name */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="name" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Merchant Name
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <User className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="name"
                                                type="text"
                                                value={data.name}
                                                onChange={(e) => { setData('name', e.target.value); clearLocalError('name'); }}
                                                placeholder="Enter owner/store name"
                                                autoComplete="name"
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white capitalize ${
                                                    (localErrors.name || errors.name) ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {(localErrors.name || errors.name) && (
                                            <p className="text-xs text-red-600 font-semibold">{localErrors.name || errors.name}</p>
                                        )}
                                    </div>

                                    {/* Email Address */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="email" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Business Email
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <Mail className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => { setData('email', e.target.value); clearLocalError('email'); }}
                                                placeholder="merchant@example.com"
                                                autoComplete="email"
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                    (localErrors.email || errors.email) ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {(localErrors.email || errors.email) && (
                                            <p className="text-xs text-red-600 font-semibold">{localErrors.email || errors.email}</p>
                                        )}
                                    </div>

                                    {/* Phone Number */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="phone" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Mobile Number
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <Phone className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="phone"
                                                type="tel"
                                                value={data.phone}
                                                onChange={(e) => {
                                                    const val = e.target.value.replace(/\D/g, '');
                                                    if (val.length <= 10) {
                                                        setData('phone', val);
                                                        clearLocalError('phone');
                                                    }
                                                }}
                                                placeholder="10-digit mobile number"
                                                autoComplete="tel"
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                    (localErrors.phone || errors.phone) ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {(localErrors.phone || errors.phone) && (
                                            <p className="text-xs text-red-600 font-semibold">{localErrors.phone || errors.phone}</p>
                                        )}
                                    </div>

                                    {/* Shop Name */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="shop_name" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Shop Name
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <Store className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="shop_name"
                                                type="text"
                                                value={data.shop_name}
                                                onChange={(e) => { setData('shop_name', e.target.value); clearLocalError('shop_name'); }}
                                                placeholder="e.g. Reader's Paradise"
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white capitalize ${
                                                    (localErrors.shop_name || errors.shop_name) ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {(localErrors.shop_name || errors.shop_name) && (
                                            <p className="text-xs text-red-600 font-semibold">{localErrors.shop_name || errors.shop_name}</p>
                                        )}
                                    </div>

                                    {/* Password */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="password" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Password
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <Lock className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="password"
                                                type={showPassword ? 'text' : 'password'}
                                                value={data.password}
                                                onChange={(e) => { setData('password', e.target.value); clearLocalError('password'); }}
                                                placeholder="Min. 6 characters"
                                                className={`w-full rounded-lg border py-2.5 pr-11 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                    (localErrors.password || errors.password) ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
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
                                        {(localErrors.password || errors.password) && (
                                            <p className="text-xs text-red-600 font-semibold">{localErrors.password || errors.password}</p>
                                        )}
                                    </div>

                                    {/* Confirm Password */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="password_confirmation" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Confirm Password
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <Lock className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="password_confirmation"
                                                type={showPassword ? 'text' : 'password'}
                                                value={data.password_confirmation}
                                                onChange={(e) => { setData('password_confirmation', e.target.value); clearLocalError('password_confirmation'); }}
                                                placeholder="Confirm your password"
                                                className={`w-full rounded-lg border py-2.5 pr-11 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                    (localErrors.password_confirmation || errors.password_confirmation) ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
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
                                        {(localErrors.password_confirmation || errors.password_confirmation) && (
                                            <p className="text-xs text-red-600 font-semibold">{localErrors.password_confirmation || errors.password_confirmation}</p>
                                        )}
                                    </div>

                                    {/* Next Button */}
                                    <button
                                        type="button"
                                        onClick={handleNextStep}
                                        className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-lg bg-primary py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/90 hover:shadow-primary/30 transition-all cursor-pointer"
                                    >
                                        Continue to Business Details
                                        <ArrowRight className="h-4.5 w-4.5" />
                                    </button>
                                </div>
                            )}

                            {/* ── STEP 2: Business & Verification Details ── */}
                            {currentStep === 2 && (
                                <div className="space-y-4 transition-all duration-300 ease-in-out">
                                    {/* GST Number */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="gst_number" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            GST Number (15 digits)
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <FileText className="h-4.5 w-4.5" />
                                            </span>
                                            <input
                                                id="gst_number"
                                                type="text"
                                                value={data.gst_number}
                                                onChange={(e) => { setData('gst_number', e.target.value.toUpperCase()); clearLocalError('gst_number'); }}
                                                placeholder="e.g. 22AAAAA0000A1Z5"
                                                maxLength={15}
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                    (localErrors.gst_number || errors.gst_number) ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {(localErrors.gst_number || errors.gst_number) && (
                                            <p className="text-xs text-red-600 font-semibold">{localErrors.gst_number || errors.gst_number}</p>
                                        )}
                                    </div>

                                    {/* GST Photo File Upload */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="gst_photo_input" className="text-[10px] font-bold uppercase tracking-wider text-secondary block">
                                            GST Registration Photo / Certificate
                                        </label>
                                        <div className="relative group">
                                            <div className={`border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-all duration-200 relative ${
                                                data.gst_photo
                                                    ? 'border-emerald-500 bg-emerald-50/20'
                                                    : (localErrors.gst_photo || errors.gst_photo)
                                                        ? 'border-red-400 bg-red-50/20'
                                                        : 'border-slate-300 hover:border-primary/80 bg-slate-50/50 hover:bg-white'
                                            }`}>
                                                <input
                                                    id="gst_photo_input"
                                                    type="file"
                                                    accept=".pdf,image/png,image/jpeg,image/jpg"
                                                    onChange={(e) => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            if (file.size > 2 * 1024 * 1024) {
                                                                setLocalErrors(prev => ({ ...prev, gst_photo: 'File size cannot exceed 2MB.' }));
                                                                return;
                                                            }
                                                            setData('gst_photo', file);
                                                            clearLocalError('gst_photo');
                                                        }
                                                    }}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                />
                                                {data.gst_photo ? (
                                                    <div className="flex flex-col items-center justify-center space-y-1">
                                                        <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                                                        <span className="text-xs font-semibold text-slate-800 break-all max-w-[280px] block">
                                                            {data.gst_photo.name}
                                                        </span>
                                                        <span className="text-[10px] text-emerald-600">
                                                            {(data.gst_photo.size / (1024 * 1024)).toFixed(2)} MB • Selected
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setData('gst_photo', null);
                                                            }}
                                                            className="text-[11px] text-red-500 hover:text-red-700 font-bold underline mt-1 relative z-20 cursor-pointer"
                                                        >
                                                            Remove file
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center space-y-1">
                                                        <FileText className="h-8 w-8 text-slate-400 group-hover:text-primary/80 transition-colors" />
                                                        <span className="text-xs font-bold text-slate-700">
                                                            Click or drag to upload document
                                                        </span>
                                                        <span className="text-[10px] text-slate-400">
                                                            PDF, PNG, JPG, or JPEG (Max 2MB)
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        {(localErrors.gst_photo || errors.gst_photo) && (
                                            <p className="text-xs text-red-600 font-semibold">{localErrors.gst_photo || errors.gst_photo}</p>
                                        )}
                                    </div>

                                    {/* Shop Address */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="address" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Shop Address (Street, Shop No., Area)
                                        </label>
                                        <div className="relative group">
                                            <span className="pointer-events-none absolute left-3.5 top-3 text-slate-400 group-focus-within:text-primary transition-colors">
                                                <MapPin className="h-4.5 w-4.5" />
                                            </span>
                                            <textarea
                                                id="address"
                                                value={data.address}
                                                onChange={(e) => { setData('address', e.target.value); clearLocalError('address'); }}
                                                placeholder="e.g. Flat/Shop No., Street Address, Area"
                                                rows={2}
                                                className={`w-full rounded-lg border py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none resize-none bg-white capitalize ${
                                                    (localErrors.address || errors.address) ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                        </div>
                                        {(localErrors.address || errors.address) && (
                                            <p className="text-xs text-red-600 font-semibold">{localErrors.address || errors.address}</p>
                                        )}
                                    </div>

                                    {/* Pincode */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="pincode" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                            Pincode (6 digits)
                                        </label>
                                        <input
                                            id="pincode"
                                            type="text"
                                            value={data.pincode}
                                            onChange={(e) => {
                                                const val = e.target.value.replace(/\D/g, '');
                                                if (val.length <= 6) {
                                                    setData('pincode', val);
                                                    clearLocalError('pincode');
                                                }
                                            }}
                                            placeholder="e.g. 400001"
                                            maxLength={6}
                                            className={`w-full rounded-lg border py-2.5 px-3.5 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
                                                (localErrors.pincode || errors.pincode) ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                            }`}
                                        />
                                        {(localErrors.pincode || errors.pincode) && (
                                            <p className="text-xs text-red-600 font-semibold">{localErrors.pincode || errors.pincode}</p>
                                        )}
                                    </div>

                                    {/* City and State Grid */}
                                    <div className="grid grid-cols-2 gap-3.5">
                                        {/* City */}
                                        <div className="space-y-1.5">
                                            <label htmlFor="city" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                                City
                                            </label>
                                            <input
                                                id="city"
                                                type="text"
                                                value={data.city}
                                                onChange={(e) => { setData('city', e.target.value); clearLocalError('city'); }}
                                                placeholder="e.g. Mumbai"
                                                className={`w-full rounded-lg border py-2.5 px-3.5 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white capitalize ${
                                                    (localErrors.city || errors.city) ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                            {(localErrors.city || errors.city) && (
                                                <p className="text-xs text-red-600 font-semibold">{localErrors.city || errors.city}</p>
                                            )}
                                        </div>

                                        {/* State */}
                                        <div className="space-y-1.5">
                                            <label htmlFor="state" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                                State
                                            </label>
                                            <input
                                                id="state"
                                                type="text"
                                                value={data.state}
                                                onChange={(e) => { setData('state', e.target.value); clearLocalError('state'); }}
                                                placeholder="e.g. Maharashtra"
                                                className={`w-full rounded-lg border py-2.5 px-3.5 text-sm text-foreground placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white capitalize ${
                                                    (localErrors.state || errors.state) ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                                }`}
                                            />
                                            {(localErrors.state || errors.state) && (
                                                <p className="text-xs text-red-600 font-semibold">{localErrors.state || errors.state}</p>
                                            )}
                                        </div>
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
                                                    Creating account...
                                                </>
                                            ) : (
                                                <>
                                                    Create Account
                                                    <ArrowRight className="h-4.5 w-4.5" />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </form>

                        {/* Customer register link */}
                        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
                            <span className="text-xs text-secondary">
                                Are you a customer?{' '}
                                <Link
                                    href={route('customer.register')}
                                    className="font-bold text-primary hover:underline cursor-pointer"
                                >
                                    Customer Register
                                </Link>
                            </span>
                        </div>

                    </div>
                </div>

            </div>
        </>
    );
}
