import { useState } from 'react';
import { Link, useForm, Head, usePage } from '@inertiajs/react';
import { BookOpen, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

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
        post(route('login.save'));
    };

    return (
        <>
            <Head title="Sign In" />

            <div className="min-h-screen bg-slate-50 flex">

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

                    <div className="relative z-10 space-y-4 my-auto max-w-lg">
                        <p className="text-xs font-bold uppercase tracking-widest text-primary">
                            Curated for Book Lovers
                        </p>
                        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight text-white tracking-tight">
                            Your gateway to millions of stories.
                        </h1>
                        <p className="text-sm leading-relaxed text-slate-300/90 font-medium max-w-md pt-2">
                            Explore thousands of handpicked titles, bestsellers, and timeless classics in our growing community of bibliophiles.
                        </p>
                    </div>

                    <div className="relative z-10" />

                </div>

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
                        <div className="mb-8 text-left">
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                                Welcome Back
                            </h2>
                            <p className="mt-2 text-xs sm:text-sm text-secondary">
                                Sign in to access your dashboard, orders, or listings.
                            </p>
                        </div>

                        {/* Flash Session Error / Success */}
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
                                    <label htmlFor="password" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                        Password
                                    </label>
                                </div>
                                <div className="relative group">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-primary transition-colors">
                                        <Lock className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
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

                        {/* Divider */}
                        <div className="my-7 flex items-center gap-3">
                            <span className="h-px flex-1 bg-slate-100" />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">or sign in with</span>
                            <span className="h-px flex-1 bg-slate-100" />
                        </div>

                        {/* Google Button */}
                        <div className="flex justify-center">
                            <a
                                href={route('auth.google')}
                                className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white py-2.5 text-xs font-semibold text-secondary hover:bg-slate-50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                            >
                                <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                                </svg>
                                Continue with Google
                            </a>
                        </div>

                        {/* Sign up links */}
                        <div className="mt-8 text-center text-xs text-secondary space-y-3">
                            <div>
                                New to {appName}?{' '}
                                <Link
                                    href={route('customer.register')}
                                    className="font-semibold text-primary hover:underline cursor-pointer text-xs"
                                >
                                    Create a customer account
                                </Link>
                            </div>
                            <div className="flex justify-center gap-4 text-[11px] border-t border-slate-100 pt-3">
                                <Link href={route('seller.register')} className="hover:text-primary transition-colors font-semibold cursor-pointer">
                                    Become a Seller
                                </Link>
                                <span className="text-slate-300">|</span>
                                <Link href={route('rider.register')} className="hover:text-primary transition-colors font-semibold cursor-pointer">
                                    Join as a Rider
                                </Link>
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        </>
    );
}
