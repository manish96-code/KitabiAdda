import { useState } from 'react';
import { Link, Head, usePage, router } from '@inertiajs/react';
import { useHttp } from '@inertiajs/react';
import { BookOpen, User, Mail, Lock, Eye, EyeOff, Phone, ArrowRight } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import EmailOtpModal from '@/components/EmailOtpModal';

export default function Register() {
    const { appName } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [otpError, setOtpError] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);

    const { data, setData, post, processing, errors } = useHttp({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('customer.register.save'), {
            onSuccess: (response) => {
                if (response?.status === 'otp_sent') {
                    toast.success(response.message);
                    setShowOtpModal(true);
                    setOtpError('');
                }
            },
        });
    };

    const handleVerifyOtp = async (otpCode) => {
        setIsVerifying(true);
        setOtpError('');

        try {
            const response = await fetch(route('customer.register.verify-otp'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content'),
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ email: data.email, otp: otpCode }),
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                toast.success('Account created successfully!');
                setShowOtpModal(false);
                // Use Inertia router for redirect to maintain SPA behavior
                router.visit(result.redirect);
            } else if (result.errors?.otp) {
                setOtpError(Array.isArray(result.errors.otp) ? result.errors.otp[0] : result.errors.otp);
            } else {
                setOtpError(result.message || 'Verification failed. Please try again.');
            }
        } catch {
            setOtpError('Something went wrong. Please try again.');
        } finally {
            setIsVerifying(false);
        }
    };

    const handleResendOtp = async () => {
        try {
            const response = await fetch(route('customer.register.resend-otp'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content'),
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ email: data.email }),
            });

            const result = await response.json();

            if (response.ok) {
                toast.success(result.message || 'New OTP sent!');
                setOtpError('');
            } else if (result.errors) {
                const firstError = Object.values(result.errors).flat()[0];
                toast.error(firstError || 'Failed to resend OTP.');
            }
        } catch {
            toast.error('Failed to resend OTP. Please try again.');
        }
    };

    return (
        <>
            <Head title="Create Account" />

            <div className="min-h-screen bg-slate-50 flex">

                {/* ── Left Panel: Cozy bookstore atmosphere and reviews (Mindblowing Visuals) ── */}
                <div className="relative hidden lg:flex lg:w-5/12 xl:w-1/2 flex-col justify-between p-12 bg-[url('/images/auth_bg.png')] bg-cover bg-center overflow-hidden">
                    
                    {/* Dark gradient blur overlay for high contrast */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-slate-900/40 backdrop-blur-[2px] z-0" />

                    {/* Header Logo */}
                    <Link href="/" className="relative flex items-center gap-2.5 w-fit z-10 hover:opacity-90 transition-opacity cursor-pointer">
                        <div className="rounded-lg bg-primary p-2 text-white shadow-lg shadow-primary/30">
                            <BookOpen className="h-5 w-5" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">
                            {appName === 'KitabiAdda' ? (
                                <>
                                    Kitabi<span className="font-semibold text-primary">Adda</span>
                                </>
                            ) : appName}
                        </span>
                    </Link>

                    {/* Middle: Clean Minimalist Heading */}
                    <div className="relative z-10 space-y-4 my-auto max-w-lg">
                        <p className="text-xs font-bold uppercase tracking-widest text-primary">
                            Join Our Reading Community
                        </p>
                        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight text-white tracking-tight">
                            Discover thousands of books, yours to explore.
                        </h1>
                        <p className="text-sm leading-relaxed text-slate-300/90 font-medium max-w-md pt-2">
                            Create your account to save your favorite titles, manage your reading wishlist, and track your library orders instantly.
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
                                <BookOpen className="h-4.5 w-4.5" />
                            </div>
                            <span className="text-lg font-bold tracking-tight text-foreground">
                                {appName === 'KitabiAdda' ? (
                                    <>
                                        Kitabi<span className="font-semibold text-secondary">Adda</span>
                                    </>
                                ) : appName}
                            </span>
                        </Link>
                    </div>

                    {/* Elevated Form Card */}
                    <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-lg p-8 sm:p-10 transition-all duration-300">

                        {/* Form Header */}
                        <div className="mb-6 text-left">
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                                Create your account
                            </h2>
                            <p className="mt-2 text-xs sm:text-sm text-secondary">
                                Already have an account?{' '}
                                <Link
                                    href={route('login')}
                                    className="font-semibold text-primary hover:underline transition-all cursor-pointer"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </div>

                        {/* Toaster for notifications */}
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

                        {/* Main Registration Form */}
                        <form onSubmit={handleSubmit} className="space-y-4">

                            {/* Full Name */}
                            <div className="space-y-1.5">
                                <label htmlFor="name" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                    Full Name
                                </label>
                                <div className="relative group">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                        <User className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="Enter your full name"
                                        autoComplete="name"
                                        
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none capitalize"
                                    />
                                </div>
                                {errors.name && (
                                    <p className="text-xs text-red-600 font-semibold">{errors.name}</p>
                                )}
                            </div>

                            {/* Email Address */}
                            <div className="space-y-1.5">
                                <label htmlFor="email" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                    Email Address
                                </label>
                                <div className="relative group">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                        <Mail className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="john@example.com"
                                        autoComplete="email"
                                        
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-xs text-red-600 font-semibold">{errors.email}</p>
                                )}
                            </div>

                            {/* Phone Number */}
                            <div className="space-y-1.5">
                                <label htmlFor="phone" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                    Phone Number
                                </label>
                                <div className="relative group">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                        <Phone className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="phone"
                                        type="tel"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="10-digit mobile number"
                                        autoComplete="tel"
                                        maxLength={10}
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
                                    />
                                </div>
                                {errors.phone && (
                                    <p className="text-xs text-red-600 font-semibold">{errors.phone}</p>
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
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Min. 6 characters"
                                        
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-11 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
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
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                        placeholder="Confirm your password"
                                        
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-11 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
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

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-lg bg-primary py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-opacity-95 hover:shadow-primary/30 transition-all disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                            >
                                {processing ? (
                                    <>
                                        <svg className="h-4 w-4 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                        </svg>
                                        Sending OTP...
                                    </>
                                ) : (
                                    <>
                                        Create Account
                                        <ArrowRight className="h-4.5 w-4.5" />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="my-6 flex items-center gap-3">
                            <span className="h-px flex-1 bg-slate-100" />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">or sign up with</span>
                            <span className="h-px flex-1 bg-slate-100" />
                        </div>

                        {/* Google Button */}
                        <div className="flex justify-center">
                            <button
                                type="button"
                                className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white py-2.5 text-xs font-semibold text-secondary hover:bg-slate-50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                            >
                                <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                                </svg>
                                Continue with Google
                            </button>
                        </div>

                    </div>
                </div>

            </div>

            {/* Email OTP Verification Modal */}
            <EmailOtpModal
                isOpen={showOtpModal}
                onClose={() => setShowOtpModal(false)}
                onVerify={handleVerifyOtp}
                onResend={handleResendOtp}
                email={data.email}
                isLoading={isVerifying}
                error={otpError}
            />
        </>
    );
}
