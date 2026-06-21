import React, { useState, useEffect } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import {
    Settings,
    Percent,
    Save,
    Loader2,
    ShieldAlert,
    FileText,
    Coins,
    BookOpen,
    Upload,
    Image as ImageIcon,
    X,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';

export default function SettingsPage({ settings }) {
    const [activeTab, setActiveTab] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('admin_settings_active_tab') || 'platform';
        }
        return 'platform';
    });

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (typeof window !== 'undefined') {
            localStorage.setItem('admin_settings_active_tab', tab);
        }
    };

    const formatDateTimeLocal = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        const pad = (num) => String(num).padStart(2, '0');
        const year = d.getFullYear();
        const month = pad(d.getMonth() + 1);
        const day = pad(d.getDate());
        const hours = pad(d.getHours());
        const minutes = pad(d.getMinutes());
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const { data, setData, post, processing, errors } = useForm({
        admin_commission: settings?.admin_commission !== undefined ? settings.admin_commission : 30.00,
        combo_discount: settings?.combo_discount !== undefined ? settings.combo_discount : 10.00,
        global_discount_name: settings?.global_discount_name || '',
        global_discount: settings?.global_discount !== undefined ? settings.global_discount : 0.00,
        global_discount_starts_at: formatDateTimeLocal(settings?.global_discount_starts_at),
        global_discount_expires_at: formatDateTimeLocal(settings?.global_discount_expires_at),
        about_title: settings?.about_title !== undefined ? settings.about_title : 'About KitabiAdda',
        about_content: settings?.about_content !== undefined ? settings.about_content : '',
        banners: (settings?.banners || []).map((b, i) => ({
            ...b,
            key_id: b.key_id || `banner_${i}_${Date.now()}`
        }))
    });

    useEffect(() => {
        if (settings?.banners) {
            setData('banners', settings.banners.map((b, i) => ({
                ...b,
                key_id: b.key_id || `banner_${i}_${Date.now()}`
            })));
        }
    }, [settings?.banners]);

    const [expandedIndex, setExpandedIndex] = useState(null);

    const addBanner = () => {
        const newBanner = {
            key_id: `banner_new_${Date.now()}_${Math.random()}`,
            image: '',
            title: '',
            subtitle: '',
            badge: '',
            linkText: '',
            _preview: null
        };
        const nextBanners = [...data.banners, newBanner];
        setData('banners', nextBanners);
        setExpandedIndex(nextBanners.length - 1);
    };

    const removeBanner = (index) => {
        const banner = data.banners[index];
        if (banner && banner._preview && banner._preview.startsWith('blob:')) {
            URL.revokeObjectURL(banner._preview);
        }
        const nextBanners = data.banners.filter((_, i) => i !== index);
        setData('banners', nextBanners);
        setExpandedIndex(null);
    };

    const handleFileChange = (index, file) => {
        if (!file) return;
        const previewUrl = URL.createObjectURL(file);
        
        const existingBanner = data.banners[index];
        if (existingBanner && existingBanner._preview && existingBanner._preview.startsWith('blob:')) {
            URL.revokeObjectURL(existingBanner._preview);
        }

        const nextBanners = data.banners.map((b, i) => {
            if (i === index) {
                return { ...b, image: file, _preview: previewUrl };
            }
            return b;
        });
        setData('banners', nextBanners);
    };

    const clearBannerFile = (index) => {
        const banner = data.banners[index];
        if (banner && banner._preview && banner._preview.startsWith('blob:')) {
            URL.revokeObjectURL(banner._preview);
        }

        const nextBanners = data.banners.map((b, i) => {
            if (i === index) {
                return { ...b, image: '', _preview: null };
            }
            return b;
        });
        setData('banners', nextBanners);
    };

    const updateBannerField = (index, field, value) => {
        const nextBanners = data.banners.map((b, i) => {
            if (i === index) {
                return { ...b, [field]: value };
            }
            return b;
        });
        setData('banners', nextBanners);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.settings.save'));
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
            <Head title="System Settings - Admin" />

            {/* ─── PAGE HEADER ─── */}
            <PageHeader
                title="System Settings"
                subtitle="Configure application-wide variables, storefront information, and commission thresholds."
            />

            {/* ─── TABS NAVIGATION ─── */}
            <div className="flex border-b border-slate-200 gap-2">
                <button
                    type="button"
                    onClick={() => handleTabChange('platform')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${activeTab === 'platform'
                            ? 'border-primary text-primary bg-primary/5 rounded-t-lg'
                            : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                        }`}
                >
                    <Coins className="h-4 w-4" />
                    <span>Commission Split</span>
                </button>
                <button
                    type="button"
                    onClick={() => handleTabChange('about')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${activeTab === 'about'
                            ? 'border-primary text-primary bg-primary/5 rounded-t-lg'
                            : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                        }`}
                >
                    <FileText className="h-4 w-4" />
                    <span>About Us Editor</span>
                </button>
                <button
                    type="button"
                    onClick={() => handleTabChange('banners')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${activeTab === 'banners'
                            ? 'border-primary text-primary bg-primary/5 rounded-t-lg'
                            : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                        }`}
                >
                    <BookOpen className="h-4 w-4" />
                    <span>Storefront Banners</span>
                </button>
            </div>

            {/* ─── SETTINGS CONTAINER ─── */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-200 hover:border-slate-300">

                {/* Tab 1: Platform Fees */}
                {activeTab === 'platform' && (
                    <>
                        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                    <Settings className="h-5 w-5 text-primary animate-spin-slow" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-slate-800 tracking-tight">Commission Configuration</h2>
                                    <p className="text-xs text-slate-400 mt-0.5">Determine the split ratio between platform fees and seller payouts.</p>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="admin_commission" className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                                        <span>Admin Commission Rate</span>
                                        <span className="text-rose-500">*</span>
                                    </label>

                                    <div className="relative w-full rounded-lg shadow-sm">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                            <Percent className="h-4 w-4" />
                                        </div>
                                        <input
                                            id="admin_commission"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="100"
                                            value={data.admin_commission}
                                            onChange={(e) => setData('admin_commission', e.target.value)}
                                            placeholder="30.00"
                                            className={`w-full rounded-lg border ${errors.admin_commission
                                                    ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                                    : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                                } bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                        />
                                    </div>

                                    {errors.admin_commission && (
                                        <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.admin_commission}</p>
                                    )}

                                    <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                                        The platform cut of each sold book. For example, setting this to 30.00% will divide sales so the platform receives 30% and the seller receives 70%.
                                    </p>
                                </div>

                                <div>
                                    <label htmlFor="combo_discount" className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                                        <span>Combo Discount Rate (Bundle)</span>
                                        <span className="text-rose-500">*</span>
                                    </label>

                                    <div className="relative w-full rounded-lg shadow-sm">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                            <Percent className="h-4 w-4" />
                                        </div>
                                        <input
                                            id="combo_discount"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="100"
                                            value={data.combo_discount}
                                            onChange={(e) => setData('combo_discount', e.target.value)}
                                            placeholder="10.00"
                                            className={`w-full rounded-lg border ${errors.combo_discount
                                                    ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                                    : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                                } bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                        />
                                    </div>

                                    {errors.combo_discount && (
                                        <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.combo_discount}</p>
                                    )}

                                    <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                                        The discount rate applied to Frequently Bought Together (Combo) bundles when purchasing two or more books together.
                                    </p>
                                </div>
                            </div>

                            {/* Global Promotional Offer Section */}
                            <div className="border-t border-slate-100 pt-6">
                                <h3 className="text-sm font-bold text-slate-800 mb-1">Global Promotional Offer</h3>
                                <p className="text-xs text-slate-400 mb-4">Set a platform-wide discount that automatically starts and expires based on a scheduled time window.</p>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Offer Name */}
                                    <div>
                                        <label htmlFor="global_discount_name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                            <span>Offer Name</span>
                                        </label>
                                        <input
                                            id="global_discount_name"
                                            type="text"
                                            value={data.global_discount_name}
                                            onChange={(e) => setData('global_discount_name', e.target.value)}
                                            placeholder="e.g. Monsoon Mega Sale"
                                            className={`w-full rounded-lg border ${errors.global_discount_name
                                                    ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                                    : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                                } bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                        />
                                        {errors.global_discount_name && (
                                            <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.global_discount_name}</p>
                                        )}
                                        <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                                            The name of the campaign displayed to customers on the storefront.
                                        </p>
                                    </div>

                                    {/* Global Discount % */}
                                    <div>
                                        <label htmlFor="global_discount" className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                                            <span>Global Discount Rate (%)</span>
                                            <span className="text-rose-500">*</span>
                                        </label>
                                        <div className="relative w-full rounded-lg shadow-sm">
                                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                                <Percent className="h-4 w-4" />
                                            </div>
                                            <input
                                                id="global_discount"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                max="100"
                                                value={data.global_discount}
                                                onChange={(e) => setData('global_discount', e.target.value)}
                                                placeholder="0.00"
                                                className={`w-full rounded-lg border ${errors.global_discount
                                                        ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                                        : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                                    } bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                            />
                                        </div>
                                        {errors.global_discount && (
                                            <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.global_discount}</p>
                                        )}
                                        <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                                            The extra percentage discount applied to the seller's listed price. Set to 0.00 to disable.
                                        </p>
                                    </div>

                                    {/* Starts At */}
                                    <div>
                                        <label htmlFor="global_discount_starts_at" className="block text-xs font-bold text-slate-600 mb-1.5">
                                            <span>Offer Start Date & Time</span>
                                        </label>
                                        <input
                                            id="global_discount_starts_at"
                                            type="datetime-local"
                                            value={data.global_discount_starts_at}
                                            onChange={(e) => setData('global_discount_starts_at', e.target.value)}
                                            className={`w-full rounded-lg border ${errors.global_discount_starts_at
                                                    ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                                    : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                                } bg-white py-2.5 px-4 text-sm text-slate-700 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                        />
                                        {errors.global_discount_starts_at && (
                                            <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.global_discount_starts_at}</p>
                                        )}
                                        <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                                            When the offer should become active. Leave blank to start immediately.
                                        </p>
                                    </div>

                                    {/* Expires At */}
                                    <div>
                                        <label htmlFor="global_discount_expires_at" className="block text-xs font-bold text-slate-600 mb-1.5">
                                            <span>Offer End Date & Time</span>
                                        </label>
                                        <input
                                            id="global_discount_expires_at"
                                            type="datetime-local"
                                            value={data.global_discount_expires_at}
                                            onChange={(e) => setData('global_discount_expires_at', e.target.value)}
                                            className={`w-full rounded-lg border ${errors.global_discount_expires_at
                                                    ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                                    : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                                } bg-white py-2.5 px-4 text-sm text-slate-700 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                        />
                                        {errors.global_discount_expires_at && (
                                            <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.global_discount_expires_at}</p>
                                        )}
                                        <p className="mt-2 text-[11px] text-slate-400 leading-normal">
                                            When the offer should automatically expire and turn off. Leave blank for no expiry.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-lg bg-amber-50/50 border border-amber-250 p-4">
                                <div className="flex gap-3">
                                    <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                                    <div className="space-y-1">
                                        <h4 className="text-xs font-bold text-amber-800">Please Note</h4>
                                        <p className="text-xs text-amber-700/90 leading-normal">
                                            Modifying the admin commission rate will only affect **new orders** placed after this update.
                                            Existing orders and past reports will retain the historic commission rate they were created with.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex h-9 px-5 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 hover:bg-primary/95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {processing ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Save className="h-4 w-4" />
                                    )}
                                    <span>{processing ? 'Saving Settings...' : 'Save Settings'}</span>
                                </button>
                            </div>
                        </form>
                    </>
                )}

                {/* Tab 2: About Us Editor */}
                {activeTab === 'about' && (
                    <>
                        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                    <FileText className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-slate-800 tracking-tight">About Storefront Editor</h2>
                                    <p className="text-xs text-slate-400 mt-0.5">Customize the company bio and story presented on the public /about page.</p>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div>
                                <label htmlFor="about_title" className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                                    <span>About Us Title</span>
                                    <span className="text-rose-500">*</span>
                                </label>

                                <input
                                    id="about_title"
                                    type="text"
                                    value={data.about_title}
                                    onChange={(e) => setData('about_title', e.target.value)}
                                    placeholder="e.g. Our Bookstore Story"
                                    className={`w-full rounded-lg border ${errors.about_title
                                            ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                            : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                        } bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                />

                                {errors.about_title && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.about_title}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="about_content" className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                                    <span>About Us Content</span>
                                    <span className="text-rose-500">*</span>
                                </label>

                                <textarea
                                    id="about_content"
                                    rows="12"
                                    value={data.about_content}
                                    onChange={(e) => setData('about_content', e.target.value)}
                                    placeholder="Describe your bookstore hub, team, objectives, and history..."
                                    className={`w-full rounded-lg border ${errors.about_content
                                            ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                            : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                        } bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                />

                                {errors.about_content && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.about_content}</p>
                                )}
                                <p className="mt-1.5 text-[10px] text-slate-400">
                                    Supports normal text and multiline formatting. It will render with paragraphs on the customer site.
                                </p>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex h-9 px-5 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 hover:bg-primary/95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {processing ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Save className="h-4 w-4" />
                                    )}
                                    <span>{processing ? 'Saving Settings...' : 'Save About Us'}</span>
                                </button>
                            </div>
                        </form>
                    </>
                )}
                {/* Tab 3: Storefront Banners */}
                {activeTab === 'banners' && (
                    <>
                        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                    <BookOpen className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-slate-800 tracking-tight">Storefront Banners Configuration</h2>
                                    <p className="text-xs text-slate-400 mt-0.5">Customize the main hero slideshow banners and interspersed promo graphics.</p>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <h3 className="text-sm font-bold text-slate-800">Dynamic Banners ({data.banners.length})</h3>
                                <button
                                    type="button"
                                    onClick={addBanner}
                                    className="inline-flex h-8 px-4 items-center justify-center gap-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-600 transition-colors border border-indigo-100 cursor-pointer"
                                >
                                    + Add New Banner
                                </button>
                            </div>

                            {data.banners.length === 0 ? (
                                <div className="border-2 border-dashed border-slate-200 rounded-xl p-12 text-center">
                                    <BookOpen className="h-10 w-10 text-slate-300 mx-auto mb-3 stroke-[1.2]" />
                                    <p className="text-xs font-bold text-slate-700">No banners configured</p>
                                    <p className="text-xs text-slate-400 mt-1 mb-4">Add at least one banner to display on the customer homepage slideshow.</p>
                                    <button
                                        type="button"
                                        onClick={addBanner}
                                        className="inline-flex h-8 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-sm hover:bg-primary/95 transition-all cursor-pointer"
                                    >
                                        + Add Your First Banner
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {data.banners.map((banner, index) => {
                                        const isExpanded = expandedIndex === index;
                                        const hasErrors = Object.keys(errors).some(key => key.startsWith(`banners.${index}.`));
                                        
                                        return (
                                            <div key={banner.key_id} className={`border rounded-xl bg-white shadow-xs overflow-hidden transition-all ${isExpanded ? 'border-primary/45 ring-1 ring-primary/5' : 'border-slate-200 hover:border-slate-300'} ${hasErrors ? 'border-rose-350 bg-rose-50/5' : ''}`}>
                                                {/* Header / Summary Card */}
                                                <div className="flex items-center justify-between p-4 bg-slate-50/50 border-b border-slate-100">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        {/* Thumbnail Preview */}
                                                        <div className="w-16 h-10 shrink-0 rounded border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
                                                            {banner._preview || banner.image ? (
                                                                <img
                                                                    src={banner._preview || (typeof banner.image === 'string' ? banner.image : '')}
                                                                    alt="Banner Preview"
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <ImageIcon className="h-4 w-4 text-slate-355" />
                                                            )}
                                                        </div>

                                                        {/* Info */}
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <span className="text-xs font-extrabold text-slate-800">Banner #{index + 1}</span>
                                                                {banner.badge && (
                                                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-150">
                                                                        {banner.badge}
                                                                    </span>
                                                                )}
                                                                {hasErrors && (
                                                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-bold bg-rose-50 text-rose-600 border border-rose-150 animate-pulse">
                                                                        Errors
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <h4 className="text-xs font-bold text-slate-500 truncate mt-0.5">
                                                                {banner.title || <span className="text-slate-400 italic">Untitled Banner</span>}
                                                            </h4>
                                                        </div>
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setExpandedIndex(isExpanded ? null : index)}
                                                            className={`inline-flex h-8 px-3.5 items-center justify-center rounded-lg border text-xs font-bold transition-colors shadow-2xs cursor-pointer ${isExpanded ? 'bg-primary text-white border-primary hover:bg-primary/95' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}
                                                        >
                                                            {isExpanded ? 'Collapse' : 'Edit'}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeBanner(index)}
                                                            className="inline-flex h-8 px-3.5 items-center justify-center rounded-lg border border-red-100 bg-white hover:bg-red-50 text-xs font-bold text-red-650 transition-colors shadow-2xs cursor-pointer"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Expanded Edit Form */}
                                                {isExpanded && (
                                                    <div className="p-5 space-y-4 border-t border-slate-100 animate-fade-in-up">
                                                        {/* Row 1: Image Selector and Badge */}
                                                        <div className="grid md:grid-cols-12 gap-5">
                                                            {/* Image Preview & File Upload (7 cols) */}
                                                            <div className="md:col-span-7 space-y-3">
                                                                <label className="block text-xs font-bold text-slate-600">Banner Image</label>
                                                                
                                                                <div className="flex gap-4 items-start">
                                                                    {/* Thumbnail Preview */}
                                                                    <div className="w-32 h-20 shrink-0 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden relative group shadow-sm">
                                                                        {banner._preview || banner.image ? (
                                                                            <img
                                                                                src={banner._preview || (banner.image && typeof banner.image === 'string' ? banner.image : '')}
                                                                                alt={`Banner ${index + 1} Preview`}
                                                                                className="w-full h-full object-cover"
                                                                            />
                                                                        ) : (
                                                                            <ImageIcon className="h-6 w-6 text-slate-300" />
                                                                        )}
                                                                    </div>

                                                                    {/* Upload Controls */}
                                                                    <div className="flex-1 space-y-2">
                                                                        <div className="flex items-center gap-2">
                                                                            <label className="inline-flex h-9 px-3.5 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors shadow-sm cursor-pointer relative">
                                                                                <Upload className="h-3.5 w-3.5 text-slate-400" />
                                                                                <span>{banner.image instanceof File ? 'Change Image' : 'Upload Image'}</span>
                                                                                <input
                                                                                    type="file"
                                                                                    accept="image/*"
                                                                                    onChange={(e) => handleFileChange(index, e.target.files[0])}
                                                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                                                />
                                                                            </label>
                                                                            
                                                                            {banner.image instanceof File && (
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => clearBannerFile(index)}
                                                                                    className="inline-flex h-9 px-3.5 items-center justify-center gap-1 rounded-lg border border-red-100 hover:bg-red-50 text-xs font-bold text-red-655 transition-colors shadow-sm cursor-pointer"
                                                                                >
                                                                                    Clear File
                                                                                </button>
                                                                            )}
                                                                        </div>
                                                                        
                                                                        <p className="text-[10px] text-slate-400 leading-tight">
                                                                            {banner.image instanceof File 
                                                                                ? `Selected: ${banner.image.name} (${(banner.image.size / 1024).toFixed(1)} KB)`
                                                                                : 'Select a JPEG, PNG, WEBP or GIF image. Max 2MB.'
                                                                            }
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                {/* Text input option */}
                                                                <div className="space-y-1.5">
                                                                    <span className="block text-[10px] font-bold text-slate-400 font-medium">Or enter Image URL / Public Asset Path</span>
                                                                    <input
                                                                        type="text"
                                                                        disabled={banner.image instanceof File}
                                                                        value={banner.image instanceof File ? '' : (banner.image || '')}
                                                                        onChange={(e) => updateBannerField(index, 'image', e.target.value)}
                                                                        placeholder="e.g. /images/my_custom_banner.png"
                                                                        className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-primary/50 focus:ring-primary/10 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
                                                                    />
                                                                </div>

                                                                {errors[`banners.${index}.image`] && (
                                                                    <p className="mt-1 text-[11px] font-semibold text-rose-500">
                                                                        {errors[`banners.${index}.image`]}
                                                                    </p>
                                                                )}
                                                            </div>

                                                            {/* Badge Title (5 cols) */}
                                                            <div className="md:col-span-5 space-y-3">
                                                                <div className="space-y-1.5">
                                                                    <label className="block text-xs font-bold text-slate-600">Badge Title</label>
                                                                    <input
                                                                        type="text"
                                                                        value={banner.badge || ''}
                                                                        onChange={(e) => updateBannerField(index, 'badge', e.target.value)}
                                                                        placeholder="Featured Event / Special Offer"
                                                                        className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-xs focus:border-primary/50 focus:ring-primary/10 focus:outline-none"
                                                                    />
                                                                    {errors[`banners.${index}.badge`] && (
                                                                        <p className="mt-1 text-[11px] font-semibold text-rose-500">
                                                                            {errors[`banners.${index}.badge`]}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Row 2: Title & Link CTA */}
                                                        <div className="grid md:grid-cols-2 gap-4">
                                                            <div className="space-y-1.5">
                                                                <label className="block text-xs font-bold text-slate-600">Banner Heading Title <span className="text-rose-500">*</span></label>
                                                                <input
                                                                    type="text"
                                                                    value={banner.title || ''}
                                                                    onChange={(e) => updateBannerField(index, 'title', e.target.value)}
                                                                    placeholder="e.g. Exclusive Book Fair 2026"
                                                                    className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-xs focus:border-primary/50 focus:ring-primary/10 focus:outline-none"
                                                                />
                                                                {errors[`banners.${index}.title`] && (
                                                                    <p className="mt-1 text-[11px] font-semibold text-rose-500">
                                                                        {errors[`banners.${index}.title`]}
                                                                    </p>
                                                                )}
                                                            </div>

                                                            <div className="space-y-1.5">
                                                                <label className="block text-xs font-bold text-slate-600">Button Call to Action (Link Text)</label>
                                                                <input
                                                                    type="text"
                                                                    value={banner.linkText || ''}
                                                                    onChange={(e) => updateBannerField(index, 'linkText', e.target.value)}
                                                                    placeholder="e.g. Explore Details / Shop Now"
                                                                    className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-xs focus:border-primary/50 focus:ring-primary/10 focus:outline-none"
                                                                />
                                                                {errors[`banners.${index}.linkText`] && (
                                                                    <p className="mt-1 text-[11px] font-semibold text-rose-500">
                                                                        {errors[`banners.${index}.linkText`]}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Row 3: Subtitle Description */}
                                                        <div className="space-y-1.5">
                                                            <label className="block text-xs font-bold text-slate-600">Banner Description Subtitle</label>
                                                            <textarea
                                                                rows="3"
                                                                value={banner.subtitle || ''}
                                                                onChange={(e) => updateBannerField(index, 'subtitle', e.target.value)}
                                                                placeholder="Brief description about the event or offer..."
                                                                className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-primary/50 focus:ring-primary/10 focus:outline-none"
                                                            />
                                                            {errors[`banners.${index}.subtitle`] && (
                                                                <p className="mt-1 text-[11px] font-semibold text-rose-500">
                                                                    {errors[`banners.${index}.subtitle`]}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {data.banners.length > 0 && (
                                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="inline-flex h-9 px-5 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 hover:bg-primary/95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        {processing ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Save className="h-4 w-4" />
                                        )}
                                        <span>{processing ? 'Saving Banners...' : 'Save Banner Configuration'}</span>
                                    </button>
                                </div>
                            )}
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}

SettingsPage.layout = AdminLayout;
