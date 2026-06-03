import { useState } from 'react';
import { Link, useForm, Head, usePage } from '@inertiajs/react';
import { Bike, Mail, Lock, Eye, EyeOff, ArrowRight, Package, Clock, Star } from 'lucide-react';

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
                            Delivery Partner Portal
                        </p>
                        <h1 className="text-4xl sm:text-5xl font-extrabold leading-[1.1] text-white tracking-tight">
                            Deliver happiness, one book at a time.
                        </h1>
                        <p className="text-sm leading-relaxed text-slate-300/80 font-medium max-w-md pt-1">
                            Join our delivery network, manage your rides efficiently, and earn on your own schedule.
                        </p>
                    </div>

                    {/* Bottom: Stats row */}
                    <div className="relative z-10 flex gap-10">
                        <div className="flex items-center gap-2.5">
                            <div className="h-9 w-9 rounded-lg bg-white/10 flex items-center justify-center">
                                <Package className="h-4 w-4 text-orange-400" />
                            </div>
                            <div>
                                <p className="text-lg font-extrabold text-white leading-none">10K+</p>
                                <p className="text-[10px] text-slate-400 font-medium mt-0.5">Books Delivered</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <div className="h-9 w-9 rounded-lg bg-white/10 flex items-center justify-center">
                                <Clock className="h-4 w-4 text-orange-400" />
                            </div>
                            <div>
                                <p className="text-lg font-extrabold text-white leading-none">28 min</p>
                                <p className="text-[10px] text-slate-400 font-medium mt-0.5">Avg Delivery</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <div className="h-9 w-9 rounded-lg bg-white/10 flex items-center justify-center">
                                <Star className="h-4 w-4 text-orange-400" />
                            </div>
                            <div>
                                <p className="text-lg font-extrabold text-white leading-none">4.8★</p>
                                <p className="text-[10px] text-slate-400 font-medium mt-0.5">Avg Rating</p>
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
                                        Kitabi<span className="font-semibold text-orange-500">Adda</span>
                                        <span className="text-[10px] ml-1.5 text-slate-400 font-medium">Rider</span>
                                    </>
                                ) : `${appName} Rider`}
                            </span>
                        </Link>
                    </div>

                    {/* Form Card */}
                    <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-lg p-8 sm:p-10">

                        {/* Form Header */}
                        <div className="mb-8 text-left">
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                                Rider Login
                            </h2>
                            <p className="mt-2 text-xs sm:text-sm text-secondary">
                                Want to become a delivery partner?{' '}
                                <Link
                                    href={route('rider.register')}
                                    className="font-semibold text-orange-500 hover:underline transition-all cursor-pointer"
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
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-orange-500 transition-colors">
                                        <Mail className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="rider-email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="Enter rider email"
                                        autoComplete="email"
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 focus:outline-none"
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
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-orange-500 transition-colors">
                                        <Lock className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="rider-password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Enter rider password"
                                        autoComplete="current-password"
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-11 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 focus:outline-none"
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
                                        className="h-4 w-4 rounded-md border-slate-300 text-orange-500 focus:ring-orange-500/20 accent-orange-500 cursor-pointer"
                                    />
                                    <span className="text-xs font-semibold text-secondary leading-none">
                                        Remember me
                                    </span>
                                </label>
                                <Link
                                    href="/forgot-password"
                                    className="text-xs font-bold text-orange-500 hover:underline cursor-pointer"
                                >
                                    Forgot password?
                                </Link>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="mt-3 flex w-full items-center justify-center gap-2.5 rounded-lg bg-orange-500 py-3 text-sm font-bold text-white hover:bg-orange-600 transition-all disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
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
                                    className="font-bold text-orange-500 hover:underline cursor-pointer"
                                >
                                    Customer Login
                                </Link>
                            </span>
                            <span className="text-xs text-secondary block">
                                Are you a seller?{' '}
                                <Link
                                    href={route('seller.login')}
                                    className="font-bold text-orange-500 hover:underline cursor-pointer"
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
