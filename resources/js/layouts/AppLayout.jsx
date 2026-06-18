import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import Header from '@/components/Header';
import toast, { Toaster } from 'react-hot-toast';
import usePageLoading from '../hooks/usePageLoading';
import FullPageLoader from '../components/FullPageLoader';
import { 
    BookOpen, 
    Send, 
    ArrowUp, 
    ShieldCheck
} from 'lucide-react';

export default function AppLayout({ children }) {
    const { flash, appName } = usePage().props;
    const loading = usePageLoading();
    
    // --- Floating Toasts via react-hot-toast ---
    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    // --- Back to Top State ---
    const [showScrollTop, setShowScrollTop] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 300) {
                setShowScrollTop(true);
            } else {
                setShowScrollTop(false);
            }
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // --- Newsletter Subscription Mock ---
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);

    const handleSubscribe = (e) => {
        e.preventDefault();
        if (email.trim()) {
            setSubscribed(true);
            setEmail('');
            toast.success('Thank you for subscribing to our newsletter!');
        }
    };

    return (
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
            
            {/* ── Sticky Top Navbar ── */}
            <Header />

            {/* ── Main Layout Body ── */}
            <main className={`flex-grow animate-fade-in relative ${loading ? 'overflow-hidden h-[calc(100vh-5rem)]' : ''}`}>
                {loading && <FullPageLoader />}
                {children}
            </main>

            {/* ── Gorgeous Dark Theme Footer ── */}
            <footer className={`bg-slate-950 border-t border-slate-900 text-slate-400 ${loading ? 'hidden' : ''}`}>
                
                {/* Upper Footer section: Grid */}
                <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
                        
                        {/* Column 1: Brand Info (4 cols) */}
                        <div className="space-y-6 lg:col-span-4">
                            <div className="flex items-center gap-2">
                                <div className="rounded bg-primary p-2 text-white">
                                    <BookOpen className="h-5 w-5" />
                                </div>
                                <span className="text-xl font-bold tracking-tight text-white">
                                    {appName === 'KitabiAdda' ? (
                                        <>
                                            Kitabi<span className="font-semibold text-indigo-400">Adda</span>
                                        </>
                                    ) : appName}
                                </span>
                            </div>
                            <p className="text-xs leading-relaxed text-slate-400">
                                Your trusted neighborhood digital bookstore. We offer a curated catalog of thousands of books, from bestsellers and educational classics to rare indie gems. Discover, read, and share.
                            </p>
                            
                            {/* Social Icons */}
                            <div className="flex items-center gap-3">
                                <a 
                                    href="#" 
                                    className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-800 bg-slate-900/50 hover:bg-primary hover:text-white hover:border-primary transition-all duration-150"
                                    aria-label="Facebook"
                                >
                                    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z" />
                                    </svg>
                                </a>
                                <a 
                                    href="#" 
                                    className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-800 bg-slate-900/50 hover:bg-primary hover:text-white hover:border-primary transition-all duration-150"
                                    aria-label="Twitter"
                                >
                                    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                    </svg>
                                </a>
                                <a 
                                    href="#" 
                                    className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-800 bg-slate-900/50 hover:bg-primary hover:text-white hover:border-primary transition-all duration-150"
                                    aria-label="Instagram"
                                >
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
                                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                                    </svg>
                                </a>
                                <a 
                                    href="#" 
                                    className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-800 bg-slate-900/50 hover:bg-primary hover:text-white hover:border-primary transition-all duration-150"
                                    aria-label="GitHub"
                                >
                                    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.646.64.699 1.026 1.592 1.026 2.683 0 3.842-2.337 4.687-4.565 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.577.688.479C19.138 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                                    </svg>
                                </a>
                            </div>
                        </div>

                        {/* Column 2: Quick Links (2 cols) */}
                        <div className="lg:col-span-2">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                                Shop & Explore
                            </h3>
                            <ul className="mt-4 space-y-2.5">
                                {['All Books', 'Best Sellers', 'New Arrivals', 'Kids Collections', 'Special Offers'].map((link) => (
                                    <li key={link}>
                                        <a href="#" className="text-xs text-slate-400 hover:text-white transition-colors duration-150">
                                            {link}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Column 3: Customer Care (2 cols) */}
                        <div className="lg:col-span-2">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                                Help & Support
                            </h3>
                            <ul className="mt-4 space-y-2.5">
                                {['Track Order', 'Shipping Policy', 'Returns & Refunds', 'FAQs & Help', 'Contact Support'].map((link) => (
                                    <li key={link}>
                                        <a href="#" className="text-xs text-slate-400 hover:text-white transition-colors duration-150">
                                            {link}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Column 4: Newsletter Box (4 cols) */}
                        <div className="space-y-4 lg:col-span-4">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                                Join Our Newsletter
                            </h3>
                            <p className="text-xs leading-relaxed text-slate-400">
                                Subscribe to receive updates, exclusive reading club picks, and special digital discounts directly to your inbox.
                            </p>
                            
                            <form onSubmit={handleSubscribe} className="flex gap-2">
                                <input
                                    type="email"
                                    placeholder="Enter your email..."
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-primary focus:outline-none"
                                />
                                <button
                                    type="submit"
                                    className="flex items-center justify-center rounded bg-primary px-4 text-xs font-semibold text-white hover:bg-opacity-95 transition-all"
                                    aria-label="Subscribe"
                                >
                                    <Send className="h-3.5 w-3.5" />
                                </button>
                            </form>
                            
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                                <span>Zero spam. Unsubscribe anytime.</span>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Lower Footer section: Copyright & Payments */}
                <div className="border-t border-slate-900 bg-slate-950/60 py-6">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                            
                            {/* Copyright */}
                            <p className="text-xs text-slate-500">
                                © {new Date().getFullYear()} {appName}. All rights reserved. Made with ❤️ for bibliophiles.
                            </p>

                            {/* Payment Gateways Mock */}
                            <div className="flex items-center gap-2.5 opacity-60">
                                <div className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-[9px] font-bold text-slate-400">VISA</div>
                                <div className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-[9px] font-bold text-slate-400">MC</div>
                                <div className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-[9px] font-bold text-slate-400">PAYPAL</div>
                                <div className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-[9px] font-bold text-slate-400">UPI</div>
                            </div>
                            
                        </div>
                    </div>
                </div>

            </footer>

            {/* ── Toaster for react-hot-toast ── */}
            <Toaster 
                position="top-right" 
                toastOptions={{
                    style: {
                        fontSize: '12px',
                        fontWeight: '500',
                        borderRadius: '6px',
                        border: '1px solid var(--border)',
                        background: '#fff',
                        color: 'var(--foreground)',
                    },
                }}
            />

            {/* ── Smooth Back to Top Button ── */}
            {showScrollTop && !loading && (
                <button
                    onClick={scrollToTop}
                    className="fixed bottom-6 left-6 z-40 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white shadow-md transition-all duration-200 hover:scale-105 hover:bg-opacity-95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 animate-bounce-subtle"
                    aria-label="Back to Top"
                >
                    <ArrowUp className="h-4.5 w-4.5" />
                </button>
            )}

        </div>
    );
}
