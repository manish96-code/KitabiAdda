import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Coins, FileText, BookOpen } from 'lucide-react';
import PageHeader from '@/components/PageHeader';

export default function SettingsLayout({ children, activeTab }) {
    return (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
            <Head title="System Settings - Admin" />

            {/* PAGE HEADER */}
            <PageHeader
                title="System Settings"
                subtitle="Configure application-wide variables, storefront information, and commission thresholds."
            />

            {/* TABS NAVIGATION */}
            <div className="flex border-b border-slate-200 gap-2">
                <Link
                    href={route('admin.settings.platform')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                        activeTab === 'platform'
                            ? 'border-primary text-primary bg-primary/5 rounded-t-lg'
                            : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                    }`}
                >
                    <Coins className="h-4 w-4" />
                    <span>Commission Split</span>
                </Link>
                <Link
                    href={route('admin.settings.about')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                        activeTab === 'about'
                            ? 'border-primary text-primary bg-primary/5 rounded-t-lg'
                            : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                    }`}
                >
                    <FileText className="h-4 w-4" />
                    <span>About Us Editor</span>
                </Link>
                <Link
                    href={route('admin.settings.banners')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                        activeTab === 'banners'
                            ? 'border-primary text-primary bg-primary/5 rounded-t-lg'
                            : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                    }`}
                >
                    <BookOpen className="h-4 w-4" />
                    <span>Storefront Banners</span>
                </Link>
            </div>

            {/* SETTINGS CONTAINER */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-200 hover:border-slate-300">
                {children}
            </div>
        </div>
    );
}
