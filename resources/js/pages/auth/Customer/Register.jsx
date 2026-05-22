import { useState } from 'react';
import { Link, useForm, Head, router } from '@inertiajs/react';
import { BookOpen, User, Mail, Lock, Eye, EyeOff, Phone, ArrowRight } from 'lucide-react';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm]   = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('customer.register.save'));
    };

    return (
        <>
            <Head title="Create Account" />

            <div className="min-h-screen bg-background flex">

                {/* ── Left Panel ── */}
                <div className="hidden lg:flex lg:w-5/12 xl:w-2/5 flex-col justify-between bg-primary p-10">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 w-fit">
                        <div className="rounded bg-white/20 p-1.5 text-white">
                            <BookOpen className="h-4.5 w-4.5" />
                        </div>
                        <span className="text-lg font-bold tracking-tight text-white">
                            Kitabi<span className="font-semibold opacity-80">Adda</span>
                        </span>
                    </Link>

                    {/* Tagline */}
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <p className="text-xs font-semibold uppercase tracking-widest text-white/60">
                                Welcome to the community
                            </p>
                            <h1 className="text-3xl font-bold leading-snug text-white">
                                Discover thousands of books, yours to explore.
                            </h1>
                        </div>
                        <p className="text-sm leading-relaxed text-white/70">
                            Join KitabiAdda and get access to bestsellers, rare titles, curated reading lists, and a community of book lovers.
                        </p>

                        {/* Features list */}
                        <ul className="mt-6 space-y-3">
                            {[
                                'Access 10,000+ book titles',
                                'Wishlist & cart management',
                                'Order tracking & history',
                                'Exclusive member discounts',
                            ].map((item) => (
                                <li key={item} className="flex items-center gap-2.5 text-sm text-white/80">
                                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-white/20 text-white text-xs">✓</span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Footer note */}
                    <p className="text-xs text-white/40">
                        © {new Date().getFullYear()} KitabiAdda. All rights reserved.
                    </p>
                </div>

                {/* ── Right Panel (Form) ── */}
                <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10">

                    {/* Mobile logo */}
                    <div className="mb-8 flex w-full max-w-sm items-center justify-between lg:hidden">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="rounded bg-primary p-1.5 text-white">
                                <BookOpen className="h-4 w-4" />
                            </div>
                            <span className="text-base font-bold tracking-tight text-foreground">
                                Kitabi<span className="font-semibold text-secondary">Adda</span>
                            </span>
                        </Link>
                    </div>

                    <div className="w-full max-w-sm">

                        {/* Heading */}
                        <div className="mb-7">
                            <h2 className="text-2xl font-bold tracking-tight text-foreground">
                                Create your account
                            </h2>
                            <p className="mt-1 text-sm text-secondary">
                                Already have an account?{' '}
                                <Link
                                    href="/login"
                                    className="font-medium text-primary transition-opacity hover:opacity-75"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-4">

                            {/* Full Name */}
                            <div className="space-y-1.5">
                                <label htmlFor="name" className="text-xs font-semibold uppercase tracking-wide text-secondary">
                                    Full Name
                                </label>
                                <div className="relative">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                        <User className="h-4 w-4" />
                                    </span>
                                    <input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="John Doe"
                                        autoComplete="name"
                                        
                                        className="w-full rounded-md border border-border bg-white py-2 pr-3 pl-9 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
                                    />
                                </div>
                                {errors.name && (
                                    <p className="text-xs text-red-600">{errors.name}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div className="space-y-1.5">
                                <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wide text-secondary">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                        <Mail className="h-4 w-4" />
                                    </span>
                                    <input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="john@example.com"
                                        autoComplete="email"
                                        
                                        className="w-full rounded-md border border-border bg-white py-2 pr-3 pl-9 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-xs text-red-600">{errors.email}</p>
                                )}
                            </div>

                            {/* Phone */}
                            <div className="space-y-1.5">
                                <label htmlFor="phone" className="text-xs font-semibold uppercase tracking-wide text-secondary">
                                    Phone Number
                                </label>
                                <div className="relative">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                        <Phone className="h-4 w-4" />
                                    </span>
                                    <input
                                        id="phone"
                                        type="tel"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="+91 98765 43210"
                                        autoComplete="tel"
                                        className="w-full rounded-md border border-border bg-white py-2 pr-3 pl-9 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
                                    />
                                </div>
                                {errors.phone && (
                                    <p className="text-xs text-red-600">{errors.phone}</p>
                                )}
                            </div>

                            {/* Password */}
                            <div className="space-y-1.5">
                                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wide text-secondary">
                                    Password
                                </label>
                                <div className="relative">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                        <Lock className="h-4 w-4" />
                                    </span>
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Min. 6 characters"
                                        className="w-full rounded-md border border-border bg-white py-2 pr-9 pl-9 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 transition-colors hover:text-secondary"
                                        tabIndex={-1}
                                        aria-label="Toggle password visibility"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="text-xs text-red-600">{errors.password}</p>
                                )}
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-primary py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? (
                                    <>
                                        <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                        </svg>
                                        Creating account...
                                    </>
                                ) : (
                                    <>
                                        Create Account
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="my-6 flex items-center gap-3">
                            <span className="h-px flex-1 bg-border" />
                            <span className="text-xs text-slate-400">or sign up with</span>
                            <span className="h-px flex-1 bg-border" />
                        </div>

                        {/* Social Buttons (placeholder) */}
                        <div className="flex justify-center">
                            <button
                                type="button"
                                className="flex items-center justify-center gap-2 rounded-md border border-border bg-white py-2 text-xs font-medium text-secondary transition-colors hover:bg-slate-50"
                            >
                                <svg className="h-4 w-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                                </svg>
                                Google
                            </button>
                        </div>

                    </div>
                </div>

            </div>
        </>
    );
}
