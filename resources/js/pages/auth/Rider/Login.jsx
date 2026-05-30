import { useState } from 'react';
import { Link, useForm, Head, usePage } from '@inertiajs/react';
import { Bike, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const { flash, appName } = usePage().props;

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('rider.login.save'));
    };

    return (
        <>
            <Head title="Rider Sign In" />

            <div className="theme-rider min-h-screen bg-slate-50 flex">

                {/* ── Left Panel: Delivery-themed atmosphere ── */}
                <div className="relative hidden lg:flex lg:w-5/12 xl:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 overflow-hidden">
                    
                    {/* Abstract background pattern */}
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-white/20 blur-3xl" />
                        <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-amber-300/20 blur-3xl" />
                        <div className="absolute top-1/2 left-1/3 w-48 h-48 rounded-full bg-orange-300/30 blur-2xl" />
                    </div>

                    {/* Header Logo */}
                    <Link href={route('home')} className="relative flex items-center gap-2.5 w-fit z-10 hover:opacity-90 transition-opacity cursor-pointer">
                        <div className="rounded-lg bg-white/20 backdrop-blur-sm p-2 text-white shadow-lg shadow-black/10 border border-white/20">
                            <Bike className="h-5 w-5" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">
                            {appName === 'KitabiAdda' ? (
                                <>
                                    Kitabi<span className="font-semibold text-white/80">Adda</span> <span className="text-xs px-2 py-0.5 rounded bg-white/20 text-white font-bold border border-white/25">Rider</span>
                                </>
                            ) : `${appName} Rider`}
                        </span>
                    </Link>

                    {/* Middle: Clean Minimalist Heading */}
                    <div className="relative z-10 space-y-4 my-auto max-w-lg">
                        <p className="text-xs font-bold uppercase tracking-widest text-white/70">
                            Rider Delivery Portal
                        </p>
                        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight text-white tracking-tight">
                            Deliver happiness, one book at a time.
                        </h1>
                        <p className="text-sm leading-relaxed text-white/80 font-medium max-w-md pt-2">
                            Join our delivery network, manage your rides efficiently, and earn on your own schedule. Every delivery brings a story home.
                        </p>
                    </div>

                    {/* Bottom: Stats */}
                    <div className="relative z-10 flex gap-8">
                        <div>
                            <p className="text-2xl font-extrabold text-white">500+</p>
                            <p className="text-xs text-white/60 font-medium">Active Riders</p>
                        </div>
                        <div>
                            <p className="text-2xl font-extrabold text-white">10K+</p>
                            <p className="text-xs text-white/60 font-medium">Books Delivered</p>
                        </div>
                        <div>
                            <p className="text-2xl font-extrabold text-white">4.8★</p>
                            <p className="text-xs text-white/60 font-medium">Avg Rating</p>
                        </div>
                    </div>

                </div>

                {/* ── Right Panel: Form container ── */}
                <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10 lg:px-16">

                    {/* Mobile logo */}
                    <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
                        <Link href={route('home')} className="flex items-center gap-2.5 cursor-pointer">
                            <div className="rounded-lg bg-primary p-2 text-white shadow-md shadow-primary/20">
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
                    <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-100/70 p-8 sm:p-10 transition-all duration-300 hover:shadow-2xl hover:shadow-slate-200/50">

                        {/* Form Header */}
                        <div className="mb-8 text-left">
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                                Rider Login
                            </h2>
                            <p className="mt-2 text-xs sm:text-sm text-secondary">
                                Want to become a delivery partner?{' '}
                                <Link
                                    href={route('rider.register')}
                                    className="font-semibold text-primary hover:underline transition-all cursor-pointer"
                                >
                                    Register now
                                </Link>
                            </p>
                        </div>

                        {/* Flash Session Messages */}
                        {flash?.error && (
                            <div className="mb-6 rounded-lg bg-red-50 p-4 border border-red-200/80 flex gap-2">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600 text-[10px] font-bold">!</span>
                                <p className="text-xs font-semibold text-red-700 leading-relaxed">{flash.error}</p>
                            </div>
                        )}
                        {flash?.success && (
                            <div className="mb-6 rounded-lg bg-emerald-50 p-4 border border-emerald-200/80 flex gap-2">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 text-[10px] font-bold">✓</span>
                                <p className="text-xs font-semibold text-emerald-700 leading-relaxed">{flash.success}</p>
                            </div>
                        )}

                        {/* Main Login Form */}
                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* Email Address */}
                            <div className="space-y-1.5">
                                <label htmlFor="rider-email" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                    Rider Email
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
                                        placeholder="Enter rider email"
                                        autoComplete="email"
                                        required
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-xs text-red-600 font-semibold">{errors.email}</p>
                                )}
                            </div>

                            {/* Password */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <label htmlFor="rider-password" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                        Password
                                    </label>
                                </div>
                                <div className="relative group">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                        <Lock className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="rider-password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Enter rider password"
                                        autoComplete="current-password"
                                        required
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

                            {/* Remember and Forgot password */}
                            <div className="flex items-center justify-between pt-1">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="h-4 w-4 rounded-md border-slate-300 text-primary focus:ring-primary/20 accent-primary cursor-pointer"
                                    />
                                    <span className="text-xs font-semibold text-secondary leading-none">
                                        Remember me
                                    </span>
                                </label>
                                <Link
                                    href="/forgot-password"
                                    className="text-xs font-bold text-primary hover:underline cursor-pointer"
                                >
                                    Forgot password?
                                </Link>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="mt-3 flex w-full items-center justify-center gap-2.5 rounded-lg bg-primary py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-opacity-95 hover:shadow-primary/30 transition-all disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                            >
                                {processing ? (
                                    <>
                                        <svg className="h-4 w-4 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                        </svg>
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Sign In
                                        <ArrowRight className="h-4.5 w-4.5" />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Other login links */}
                        <div className="mt-8 pt-6 border-t border-slate-100 text-center space-y-2">
                            <span className="text-xs text-secondary block">
                                Are you a customer?{' '}
                                <Link
                                    href={route('customer.login')}
                                    className="font-bold text-primary hover:underline cursor-pointer"
                                >
                                    Customer Login
                                </Link>
                            </span>
                            <span className="text-xs text-secondary block">
                                Are you a seller?{' '}
                                <Link
                                    href={route('seller.login')}
                                    className="font-bold text-primary hover:underline cursor-pointer"
                                >
                                    Seller Login
                                </Link>
                            </span>
                        </div>

                    </div>
                </div>

            </div>
        </>
    );
}
