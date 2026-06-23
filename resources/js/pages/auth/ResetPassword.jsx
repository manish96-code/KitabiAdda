import { useState, useEffect } from 'react';
import { Link, useForm, Head, usePage } from '@inertiajs/react';
import { BookOpen, Mail, Lock, Key, Eye, EyeOff, ArrowRight, ArrowLeft } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function ResetPassword({ email, otp }) {
    const { flash, appName } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    const { data, setData, post, processing, errors } = useForm({
        email: email || '',
        otp: otp || '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('password.update'));
    };

    return (
        <>
            <Head title="Reset Password" />

            <div className="min-h-screen bg-slate-50 flex">

                {/* Left Panel: Cozy bookstore atmosphere */}
                <div className="relative hidden lg:flex lg:w-5/12 xl:w-1/2 flex-col justify-between p-12 bg-[url('/images/auth_bg.png')] bg-cover bg-center overflow-hidden">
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

                    {/* Middle Title */}
                    <div className="relative z-10 space-y-4 my-auto max-w-lg">
                        <p className="text-xs font-bold uppercase tracking-widest text-primary">
                            Security Verification
                        </p>
                        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight text-white tracking-tight">
                            Choose a new secure password.
                        </h1>
                        <p className="text-sm leading-relaxed text-slate-300/90 font-medium max-w-md pt-2">
                            Please enter the 6-digit OTP code sent to your email to verify your identity, then configure your new password.
                        </p>
                    </div>

                    <div className="relative z-10" />
                </div>

                {/* Right Panel: Reset Password Form */}
                <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10 lg:px-16">

                    {/* Mobile Logo */}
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
                        <div className="mb-8 text-left">
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                                Reset Password
                            </h2>
                            <p className="mt-2 text-xs sm:text-sm text-secondary">
                                Complete your password reset securely.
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

                        {/* Reset Password Form */}
                        <form onSubmit={handleSubmit} className="space-y-4.5">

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
                                        placeholder="Enter your email"
                                        autoComplete="email"
                                        disabled
                                        className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-xs text-red-600 font-semibold">{errors.email}</p>
                                )}
                            </div>

                            {/* OTP Field */}
                            <div className="space-y-1.5">
                                <label htmlFor="otp" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                    Verification Code (OTP)
                                </label>
                                <div className="relative group">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                        <Key className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="otp"
                                        type="text"
                                        value={data.otp}
                                        onChange={(e) => {
                                            const val = e.target.value.replace(/\D/g, '');
                                            if (val.length <= 6) {
                                                setData('otp', val);
                                            }
                                        }}
                                        placeholder="Enter 6-digit OTP"
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 tracking-wider transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
                                        maxLength={6}
                                    />
                                </div>
                                {errors.otp && (
                                    <p className="text-xs text-red-600 font-semibold">{errors.otp}</p>
                                )}
                            </div>

                            {/* New Password */}
                            <div className="space-y-1.5">
                                <label htmlFor="password" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                    New Password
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
                                className="w-full mt-2.5 flex items-center justify-center gap-2.5 rounded-lg bg-primary py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-opacity-95 hover:shadow-primary/30 transition-all disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                            >
                                {processing ? (
                                    <>
                                        <svg className="h-4 w-4 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                        </svg>
                                        Resetting Password...
                                    </>
                                ) : (
                                    <>
                                        Reset Password
                                        <ArrowRight className="h-4.5 w-4.5" />
                                    </>
                                )}
                            </button>

                            {/* Back to Request OTP / Back to Login Links */}
                            <div className="flex items-center justify-between pt-2.5 text-xs font-bold text-secondary">
                                <Link
                                    href={route('password.request')}
                                    className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    Request New OTP
                                </Link>
                                <Link
                                    href={route('login')}
                                    className="hover:text-primary transition-colors cursor-pointer"
                                >
                                    Login Page
                                </Link>
                            </div>

                        </form>

                    </div>
                </div>

            </div>
        </>
    );
}
