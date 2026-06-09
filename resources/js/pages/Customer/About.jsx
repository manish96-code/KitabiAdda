import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { BookOpen, Sparkles, Award, Compass, Heart } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';

export default function About({ about }) {
    // split content by new lines to render paragraphs
    const paragraphs = about?.content 
        ? about.content.split('\n').filter(p => p.trim() !== '') 
        : [];

    return (
        <div className="min-h-screen bg-slate-50/50 pb-16">
            <Head title={`${about?.title || 'About Us'} - KitabiAdda`} />

            {/* ─── HERO HEADER ─── */}
            <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white relative overflow-hidden py-16 sm:py-20 px-4">
                {/* Decorative gradients */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.15),transparent_60%)] pointer-events-none" />
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

                <div className="max-w-4xl mx-auto text-center space-y-4 relative z-10">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 px-4 py-1.5 text-xs font-bold text-indigo-300 animate-pulse">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Discover Our Story</span>
                    </div>

                    <h1
                        className="text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl text-white"
                        style={{ fontFamily: '"Libre Baskerville", "Georgia", serif' }}
                    >
                        {about?.title || 'About KitabiAdda'}
                    </h1>

                    <p className="max-w-2xl mx-auto text-xs sm:text-sm text-slate-300 font-medium">
                        Empowering readers, connecting communities, and sharing the magic of stories.
                    </p>
                </div>
            </div>

            {/* ─── ABOUT CONTENT BOARD ─── */}
            <div className="max-w-4xl mx-auto px-4 -mt-10 sm:-mt-12 relative z-20">
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-100/50 p-6 sm:p-10 space-y-8">
                    
                    {/* Story Content */}
                    <div className="prose prose-slate max-w-none text-slate-600 text-sm sm:text-base space-y-5">
                        {paragraphs.length > 0 ? (
                            paragraphs.map((para, index) => (
                                <p key={index} className="leading-relaxed">
                                    {para}
                                </p>
                            ))
                        ) : (
                            <p className="text-center text-slate-400 py-8 font-medium">
                                No details have been added about this bookstore yet. Please check back later.
                            </p>
                        )}
                    </div>

                    {/* Features/Values Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-slate-100">
                        <div className="space-y-2 text-center sm:text-left">
                            <div className="h-10 w-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center mx-auto sm:mx-0 text-indigo-600">
                                <Award className="h-5 w-5" />
                            </div>
                            <h3 className="font-extrabold text-slate-800 text-sm">Quality Curation</h3>
                            <p className="text-xs text-slate-400 leading-normal">
                                We select and verify each partner book listing to ensure proper print condition and reliable reading quality.
                            </p>
                        </div>
                        <div className="space-y-2 text-center sm:text-left">
                            <div className="h-10 w-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto sm:mx-0 text-emerald-600">
                                <Compass className="h-5 w-5" />
                            </div>
                            <h3 className="font-extrabold text-slate-800 text-sm">Community Mission</h3>
                            <p className="text-xs text-slate-400 leading-normal">
                                Providing students, scholars, and casual readers access to books at highly pocket-friendly budgets.
                            </p>
                        </div>
                        <div className="space-y-2 text-center sm:text-left">
                            <div className="h-10 w-10 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center mx-auto sm:mx-0 text-rose-600">
                                <Heart className="h-5 w-5" />
                            </div>
                            <h3 className="font-extrabold text-slate-800 text-sm">Customer First</h3>
                            <p className="text-xs text-slate-400 leading-normal">
                                Fast verification support, seamless payment options, and friendly delivery services across regions.
                            </p>
                        </div>
                    </div>

                </div>

                {/* Back to Home Button */}
                <div className="mt-8 text-center">
                    <Link
                        href={route('home')}
                        className="inline-flex h-10 px-6 items-center justify-center gap-2 rounded-lg bg-indigo-650 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/35 hover:bg-indigo-750 transition-all duration-200 cursor-pointer"
                    >
                        <BookOpen className="h-4 w-4" />
                        <span>Explore Our Catalog</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}

About.layout = AppLayout;
