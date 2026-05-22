import { useState } from 'react';
import { Link, useForm, Head, usePage } from '@inertiajs/react';
import { Store, User, Mail, Lock, Eye, EyeOff, Phone, ArrowRight } from 'lucide-react';

export default function Register() {
    const { appName } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('seller.register.save'));
    };

    return (
        <>
            <Head title="Seller Create Account" />

            <div className="min-h-screen bg-slate-50 flex">

                {/* ── Left Panel: Cozy bookstore atmosphere and reviews (Mindblowing Visuals) ── */}
                <div className="relative hidden lg:flex lg:w-5/12 xl:w-1/2 flex-col justify-between p-12 bg-[url('/images/auth_bg.png')] bg-cover bg-center overflow-hidden">
                    
                    {/* Dark gradient blur overlay for high contrast */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-indigo-950/70 to-slate-900/40 backdrop-blur-[2px] z-0" />

                    {/* Header Logo */}
                    <Link href="/" className="relative flex items-center gap-2.5 w-fit z-10 hover:opacity-90 transition-opacity cursor-pointer">
                        <div className="rounded-lg bg-indigo-600 p-2 text-white shadow-lg shadow-indigo-600/30">
                            <Store className="h-5 w-5" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">
                            {appName === 'KitabiAdda' ? (
                                <>
                                    Kitabi<span className="font-semibold text-indigo-400">Adda</span> <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-400/20">Seller</span>
                                </>
                            ) : `${appName} Seller`}
                        </span>
                    </Link>

                    {/* Middle: Clean Minimalist Heading */}
                    <div className="relative z-10 space-y-4 my-auto max-w-lg">
                        <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">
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
                            <div className="rounded-lg bg-indigo-600 p-2 text-white shadow-md shadow-indigo-600/20">
                                <Store className="h-4.5 w-4.5" />
                            </div>
                            <span className="text-lg font-bold tracking-tight text-foreground">
                                {appName === 'KitabiAdda' ? (
                                    <>
                                        Kitabi<span className="font-semibold text-indigo-600">Adda</span> <span className="text-xs font-normal text-secondary">Seller</span>
                                    </>
                                ) : `${appName} Seller`}
                            </span>
                        </Link>
                    </div>

                    {/* Elevated Form Card */}
                    <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-100/70 p-8 sm:p-10 transition-all duration-300 hover:shadow-2xl hover:shadow-slate-200/50">

                        {/* Form Header */}
                        <div className="mb-6 text-left">
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                                Create seller account
                            </h2>
                            <p className="mt-2 text-xs sm:text-sm text-secondary">
                                Already registered as seller?{' '}
                                <Link
                                    href={route('seller.login')}
                                    className="font-semibold text-indigo-600 hover:underline transition-all cursor-pointer"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </div>

                        {/* Main Registration Form */}
                        <form onSubmit={handleSubmit} className="space-y-4">

                            {/* Full Name */}
                            <div className="space-y-1.5">
                                <label htmlFor="name" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                    Merchant Name
                                </label>
                                <div className="relative group">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                        <User className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="Enter owner/store name"
                                        autoComplete="name"
                                        required
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 focus:outline-none"
                                    />
                                </div>
                                {errors.name && (
                                    <p className="text-xs text-red-600 font-semibold">{errors.name}</p>
                                )}
                            </div>

                            {/* Email Address */}
                            <div className="space-y-1.5">
                                <label htmlFor="email" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                    Business Email
                                </label>
                                <div className="relative group">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                        <Mail className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="merchant@example.com"
                                        autoComplete="email"
                                        required
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 focus:outline-none"
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-xs text-red-600 font-semibold">{errors.email}</p>
                                )}
                            </div>

                            {/* Phone Number */}
                            <div className="space-y-1.5">
                                <label htmlFor="phone" className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                                    Mobile Number
                                </label>
                                <div className="relative group">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                        <Phone className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="phone"
                                        type="tel"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="10-digit mobile number"
                                        autoComplete="tel"
                                        required
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 focus:outline-none"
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
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                        <Lock className="h-4.5 w-4.5" />
                                    </span>
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Min. 6 characters"
                                        required
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-11 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 focus:outline-none"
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

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-lg bg-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 hover:bg-opacity-95 hover:shadow-indigo-600/30 transition-all disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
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
                        </form>

                        {/* Customer register link */}
                        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
                            <span className="text-xs text-secondary">
                                Are you a customer?{' '}
                                <Link
                                    href={route('customer.register')}
                                    className="font-bold text-indigo-600 hover:underline cursor-pointer"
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
