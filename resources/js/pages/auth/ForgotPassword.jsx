import { useEffect } from 'react';
import { Link, useForm, Head, usePage } from '@inertiajs/react';
import { BookOpen, Mail, ArrowRight, ArrowLeft } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function ForgotPassword() {
    const { flash, appName } = usePage().props;

    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <>
            <Head title="Forgot Password" />

            <div className="min-h-screen bg-slate-50 flex">

                {/* Left Panel: Cozy bookstore atmosphere (Mindblowing Visuals) */}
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

                    {/* Middle Kop */}
                    <div className="relative z-10 space-y-4 my-auto max-w-lg">
                        <p className="text-xs font-bold uppercase tracking-widest text-primary">
                            Security Verification
                        </p>
                        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight text-white tracking-tight">
                            Recover your account password.
                        </h1>
                        <p className="text-sm leading-relaxed text-slate-300/90 font-medium max-w-md pt-2">
                            Enter your registered email address and we will send you a 6-digit verification code to securely reset your password.
                        </p>
                    </div>

                    <div className="relative z-10" />
                </div>

                {/* Right Panel: Forgot Password Form */}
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
                                Forgot Password
                            </h2>
                            <p className="mt-2 text-xs sm:text-sm text-secondary">
                                Send a security code to your registered email.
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

                        {/* Forgot Password Request Form */}
                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* Email Address Field */}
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
                                        placeholder="Enter your registered email"
                                        autoComplete="email"
                                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-4.5 pl-10 text-sm text-foreground placeholder-slate-400 transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-xs text-red-600 font-semibold">{errors.email}</p>
                                )}
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full flex items-center justify-center gap-2.5 rounded-lg bg-primary py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-opacity-95 hover:shadow-primary/30 transition-all disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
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
                                        Send OTP
                                        <ArrowRight className="h-4.5 w-4.5" />
                                    </>
                                )}
                            </button>

                            {/* Return to Sign In */}
                            <div className="flex justify-center pt-2">
                                <Link
                                    href={route('login')}
                                    className="flex items-center gap-2 text-xs font-bold text-secondary hover:text-primary transition-colors cursor-pointer"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    Back to Sign In
                                </Link>
                            </div>

                        </form>

                    </div>
                </div>

            </div>
        </>
    );
}
