import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { 
    BookOpen, 
    Sparkles, 
    Award, 
    Compass, 
    Heart, 
    BookOpenCheck,
    Users,
    ShieldCheck,
    Quote
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';

export default function About({ about }) {
    // split content by new lines to render paragraphs
    const paragraphs = about?.content 
        ? about.content.split('\n').filter(p => p.trim() !== '') 
        : [];

    return (
        <div className="min-h-screen bg-[#fcfbf7] pb-20 paper-grain">
            <Head title={`${about?.title || 'About Us'} - KitabiAdda`} />

            {/* ─── PREMIUM HERO HEADER WITH DECORATIVE ACCENTS ─── */}
            <div className="relative overflow-hidden bg-slate-900 text-white py-20 sm:py-28 px-4 border-b border-slate-800">
                {/* Visual design nodes */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.18),transparent_50%)] pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.08),transparent_50%)] pointer-events-none" />
                <div className="absolute -top-12 -left-12 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-5xl mx-auto text-center space-y-5 relative z-10">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-4 py-1.5 text-xs font-bold text-primary backdrop-blur-sm tracking-wider uppercase">
                        <Sparkles className="h-3.5 w-3.5 text-primary animate-pulse" />
                        <span>Our Philosophy</span>
                    </div>

                    <h1
                        className="text-4xl sm:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-tight"
                        style={{ fontFamily: '"Libre Baskerville", "Georgia", serif' }}
                    >
                        {about?.title || 'About KitabiAdda'}
                    </h1>

                    <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-400 font-medium leading-relaxed">
                        Connecting passionate bibliophiles, empowering independent sellers, and cultivating a sustainable reading ecosystem.
                    </p>
                </div>
            </div>

            {/* ─── TWO-COLUMN CONTENT GRID ─── */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-10 sm:-mt-14 relative z-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    
                    {/* LEFT PANEL: Dynamic Story Content (8 Cols) */}
                    <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-100/50 p-6 sm:p-10 space-y-8">
                        <div>
                            <h2 
                                className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2 border-b border-slate-100 pb-4"
                                style={{ fontFamily: '"Libre Baskerville", "Georgia", serif' }}
                            >
                                <BookOpenCheck className="h-6 w-6 text-primary" />
                                Our Journey & Story
                            </h2>
                        </div>

                        {/* Story Paragraphs */}
                        <div className="prose prose-slate max-w-none text-slate-600 text-sm sm:text-base space-y-6">
                            {paragraphs.length > 0 ? (
                                paragraphs.map((para, index) => {
                                    // Highlight the first paragraph with a larger font and left primary accent
                                    if (index === 0) {
                                        return (
                                            <p key={index} className="text-slate-800 font-medium text-base sm:text-lg leading-relaxed border-l-4 border-primary pl-4 py-1 italic bg-slate-50/50 rounded-r-lg">
                                                {para}
                                            </p>
                                        );
                                    }
                                    return (
                                        <p key={index} className="leading-relaxed">
                                            {para}
                                        </p>
                                    );
                                })
                            ) : (
                                <p className="text-center text-slate-400 py-12 font-medium">
                                    No details have been added about this bookstore yet. Please check back later.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* RIGHT PANEL: Stats, Quotes & Info (4 Cols) */}
                    <div className="lg:col-span-4 space-y-6">
                        
                        {/* A. Platform Stats Card */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg shadow-slate-100/50 p-6 space-y-5">
                            <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                                <Award className="h-4 w-4 text-primary" />
                                KitabiAdda At A Glance
                            </h3>

                            <div className="divide-y divide-slate-100 text-slate-700">
                                <div className="py-3.5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                            <BookOpen className="h-4 w-4" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-600">Listed Volumes</span>
                                    </div>
                                    <span className="text-sm font-black text-slate-800 font-mono bg-slate-100 px-2 py-0.5 rounded">10,000+</span>
                                </div>

                                <div className="py-3.5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                                            <Users className="h-4 w-4" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-600">Verified Sellers</span>
                                    </div>
                                    <span className="text-sm font-black text-slate-800 font-mono bg-slate-100 px-2 py-0.5 rounded">500+</span>
                                </div>

                                <div className="py-3.5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600">
                                            <ShieldCheck className="h-4 w-4" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-600">Happy Readers</span>
                                    </div>
                                    <span className="text-sm font-black text-slate-800 font-mono bg-slate-100 px-2 py-0.5 rounded">15,000+</span>
                                </div>
                            </div>
                        </div>

                        {/* B. Visual Quote Box */}
                        <div className="bg-gradient-to-tr from-primary/95 to-slate-900 rounded-2xl text-white p-6 shadow-xl relative overflow-hidden border border-primary/50">
                            <div className="absolute top-0 right-0 p-3 text-primary/20">
                                <Quote className="h-16 w-16 rotate-180" />
                            </div>
                            <div className="space-y-4 relative z-10">
                                <Quote className="h-6 w-6 text-primary" />
                                <p className="text-xs sm:text-sm font-medium italic text-slate-300 leading-relaxed">
                                    "A room without books is like a body without a soul. Our platform is designed to let every book find its next home."
                                </p>
                                <div className="pt-2">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-primary">— Bookstore Founder</p>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>

                {/* ─── VALUE PILLARS SECTION ─── */}
                <div className="mt-12 space-y-6">
                    <div className="text-center space-y-1">
                        <h2 
                            className="text-2xl font-black text-slate-800 tracking-tight"
                            style={{ fontFamily: '"Libre Baskerville", "Georgia", serif' }}
                        >
                            Our Core Pillars
                        </h2>
                        <p className="text-xs text-slate-500 font-medium">Why thousands of sellers and customers trust KitabiAdda</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        
                        {/* Card 1 */}
                        <div className="bg-white rounded-xl border border-slate-200/80 shadow-md shadow-slate-100/10 p-6 space-y-3 hover:-translate-y-1 hover:shadow-lg hover:border-slate-300 transition-all duration-200 group">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                                <Award className="h-5 w-5" />
                            </div>
                            <h3 className="font-extrabold text-slate-800 text-sm">Quality Curation</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                We select and verify each partner book listing to ensure proper print condition and reliable reading quality.
                            </p>
                        </div>

                        {/* Card 2 */}
                        <div className="bg-white rounded-xl border border-slate-200/80 shadow-md shadow-slate-100/10 p-6 space-y-3 hover:-translate-y-1 hover:shadow-lg hover:border-slate-300 transition-all duration-200 group">
                            <div className="h-10 w-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
                                <Compass className="h-5 w-5" />
                            </div>
                            <h3 className="font-extrabold text-slate-800 text-sm">Community Mission</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Providing students, scholars, and casual readers access to books at highly pocket-friendly budgets.
                            </p>
                        </div>

                        {/* Card 3 */}
                        <div className="bg-white rounded-xl border border-slate-200/80 shadow-md shadow-slate-100/10 p-6 space-y-3 hover:-translate-y-1 hover:shadow-lg hover:border-slate-300 transition-all duration-200 group">
                            <div className="h-10 w-10 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 group-hover:scale-105 transition-transform">
                                <Heart className="h-5 w-5" />
                            </div>
                            <h3 className="font-extrabold text-slate-800 text-sm">Customer First</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Fast verification support, seamless payment options, and friendly delivery services across regions.
                            </p>
                        </div>

                    </div>
                </div>

                {/* ─── BOTTOM CTA SECTION ─── */}
                <div className="mt-16 text-center space-y-4">
                    <div className="inline-flex rounded-lg shadow-sm">
                        <Link
                            href={route('home')}
                            className="inline-flex h-11 px-7 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 hover:bg-primary/95 transition-all duration-200 cursor-pointer"
                        >
                            <BookOpen className="h-4.5 w-4.5" />
                            <span>Explore Book Catalog</span>
                        </Link>
                    </div>
                </div>

            </div>
        </div>
    );
}

About.layout = AppLayout;
