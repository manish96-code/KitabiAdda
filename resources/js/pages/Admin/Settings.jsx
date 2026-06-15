import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import {
    Settings,
    Percent,
    Save,
    Loader2,
    ShieldAlert,
    FileText,
    Coins,
    Image as ImageIcon,
    Plus,
    Trash2,
    Globe,
    Link as LinkIcon,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';

export default function SettingsPage({ settings }) {
    const [activeTab, setActiveTab] = useState('platform');

    // Commission/About form
    const { data, setData, post, processing, errors } = useForm({
        admin_commission: settings?.admin_commission !== undefined ? settings.admin_commission : 30.00,
        about_title: settings?.about_title !== undefined ? settings.about_title : 'About KitabiAdda',
        about_content: settings?.about_content !== undefined ? settings.about_content : '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.settings.save'));
    };

    // Banner form state using useForm
    const { data: bannerData, setData: setBannerData, post: postBanner, processing: bannerProcessing, reset: resetBannerForm, errors: bannerErrors } = useForm({
        image: null,
        title: '',
        description: '',
        badge: '',
        btnText: '',
        btnLink: '',
    });

    const [imagePreview, setImagePreview] = useState(null);

    const handleBannerSubmit = (e) => {
        e.preventDefault();
        postBanner(route('admin.settings.banners.add'), {
            onSuccess: () => {
                resetBannerForm();
                setImagePreview(null);
            }
        });
    };

    const handleBannerDelete = (bannerId) => {
        if (confirm('Are you sure you want to delete this banner?')) {
            router.delete(route('admin.settings.banners.delete', bannerId), {
                preserveScroll: true
            });
        }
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
                    onClick={() => setActiveTab('platform')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                        activeTab === 'platform'
                            ? 'border-primary text-primary bg-primary/5 rounded-t-lg'
                            : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                    }`}
                >
                    <Coins className="h-4 w-4" />
                    <span>Commission Split</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('about')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                        activeTab === 'about'
                            ? 'border-primary text-primary bg-primary/5 rounded-t-lg'
                            : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                    }`}
                >
                    <FileText className="h-4 w-4" />
                    <span>About Us Editor</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('banners')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                        activeTab === 'banners'
                            ? 'border-primary text-primary bg-primary/5 rounded-t-lg'
                            : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                    }`}
                >
                    <ImageIcon className="h-4 w-4" />
                    <span>Homepage Banners</span>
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
                            <div>
                                <label htmlFor="admin_commission" className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                                    <span>Admin Commission Rate</span>
                                    <span className="text-rose-500">*</span>
                                </label>
                                
                                <div className="relative max-w-xs rounded-lg shadow-sm">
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
                                        className={`w-full rounded-lg border ${
                                            errors.admin_commission 
                                                ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' 
                                                : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                        } bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                        required
                                    />
                                </div>
                                
                                {errors.admin_commission && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.admin_commission}</p>
                                )}
                                
                                <p className="mt-2 text-xs text-slate-400 leading-normal">
                                    This percentage defines the platform cut of each sold book. For example, setting this to 30.00% will divide sales so the platform receives 30% and the seller receives 70%.
                                </p>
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
                                    className={`w-full rounded-lg border ${
                                        errors.about_title 
                                            ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' 
                                            : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                    } bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                    required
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
                                    className={`w-full rounded-lg border ${
                                        errors.about_content 
                                            ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' 
                                            : 'border-slate-200 focus:border-primary/50 focus:ring-primary/10'
                                    } bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                    required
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

                {/* Tab 3: Homepage Banners */}
                {activeTab === 'banners' && (
                    <>
                        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                    <ImageIcon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-slate-800 tracking-tight">Homepage Banners</h2>
                                    <p className="text-xs text-slate-400 mt-0.5">Manage the carousel slides and banners displayed on the customer landing page.</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 space-y-8">
                            {/* Banners Grid */}
                            <div>
                                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                                    <span>Active Banners</span>
                                    <span className="px-2 py-0.5 rounded-full bg-slate-100 border text-[10px] font-bold text-slate-500">
                                        {(settings?.homepage_banners || []).length}
                                    </span>
                                </h3>

                                {(settings?.homepage_banners || []).length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {settings.homepage_banners.map((banner, index) => (
                                            <div key={banner.id || index} className="group relative rounded-xl border border-slate-200 overflow-hidden bg-slate-50 transition-all hover:shadow-md">
                                                <div className="aspect-[21/9] w-full overflow-hidden bg-slate-205 relative">
                                                    <img 
                                                        src={banner.image_url} 
                                                        alt={banner.title} 
                                                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                                                    />
                                                    <div className="absolute inset-0 bg-black/40 p-4 flex flex-col justify-end text-white">
                                                        <span className="self-start px-2 py-0.5 rounded bg-white/20 backdrop-blur-xs text-[9px] font-bold uppercase tracking-wider mb-1.5">
                                                            {banner.badge}
                                                        </span>
                                                        <h4 className="font-extrabold text-sm sm:text-base leading-tight truncate">{banner.title}</h4>
                                                        <p className="text-[10px] text-white/80 line-clamp-1 mt-0.5 font-medium">{banner.description}</p>
                                                    </div>
                                                    
                                                    {/* Delete button overlay */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleBannerDelete(banner.id)}
                                                        className="absolute top-2 right-2 h-7 w-7 rounded-lg bg-white/95 text-rose-500 shadow-sm flex items-center justify-center hover:bg-rose-50 hover:text-rose-600 transition-all border border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                                        title="Delete Banner"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                                <div className="p-3 bg-white border-t border-slate-150 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                                                    <span className="truncate max-w-[150px] flex items-center gap-1">
                                                        <Globe className="h-3 w-3 text-slate-400" />
                                                        {banner.btnText}
                                                    </span>
                                                    <span className="truncate max-w-[150px] font-mono text-[10px] text-slate-400">
                                                        {banner.btnLink}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200 flex flex-col items-center">
                                        <ImageIcon className="h-10 w-10 text-slate-300 mb-2.5" />
                                        <p className="text-xs font-bold text-slate-500">No active banners uploaded yet</p>
                                        <p className="text-[10px] text-slate-400 mt-1 max-w-xs px-4">
                                            Add a banner using the form below to customize your store landing hero section.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Add New Banner Form */}
                            <div className="border-t border-slate-200 pt-6">
                                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                                    <Plus className="h-4.5 w-4.5 text-primary" />
                                    <span>Add New Banner</span>
                                </h3>

                                <form onSubmit={handleBannerSubmit} className="space-y-4 max-w-2xl bg-slate-50/40 p-5 rounded-xl border border-slate-100">
                                    {/* Image File Picker & Preview */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                                            <span>Banner Image</span>
                                            <span className="text-rose-500">*</span>
                                        </label>

                                        <div className="flex flex-col sm:flex-row gap-4 items-start">
                                            {/* Preview window */}
                                            <div className="aspect-[21/9] w-full sm:w-[240px] rounded-xl border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center shrink-0 shadow-xs relative">
                                                {imagePreview ? (
                                                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="text-center p-4">
                                                        <ImageIcon className="h-8 w-8 text-slate-350 mx-auto mb-1.5" />
                                                        <span className="text-[9px] text-slate-450 font-bold uppercase">No Image Picked</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="space-y-2 flex-1">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            setBannerData('image', file);
                                                            const reader = new FileReader();
                                                            reader.onloadend = () => setImagePreview(reader.result);
                                                            reader.readAsDataURL(file);
                                                        }
                                                    }}
                                                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/15 file:cursor-pointer"
                                                    required
                                                />
                                                <p className="text-[10px] text-slate-400 leading-normal">
                                                    Recommended aspect ratio is 21:9 (e.g. 1920x820 pixels). Max file size is 2MB. Support formats: WebP, PNG, JPG.
                                                </p>
                                                {bannerErrors.image && (
                                                    <p className="mt-1 text-[11px] font-semibold text-rose-500">{bannerErrors.image}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Fields Group Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Title */}
                                        <div className="sm:col-span-2">
                                            <label htmlFor="banner_title" className="block text-xs font-bold text-slate-600 mb-1.5">
                                                Banner Title <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                id="banner_title"
                                                type="text"
                                                value={bannerData.title}
                                                onChange={(e) => setBannerData('title', e.target.value)}
                                                placeholder="e.g. Mega Summer Book Carnival"
                                                className="w-full rounded-lg border border-slate-200 focus:border-primary/50 focus:ring-primary/10 bg-white py-2 px-3 text-xs text-slate-700 placeholder-slate-405 transition-all duration-200 focus:ring-2 focus:outline-none"
                                                required
                                            />
                                            {bannerErrors.title && (
                                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{bannerErrors.title}</p>
                                            )}
                                        </div>

                                        {/* Description */}
                                        <div className="sm:col-span-2">
                                            <label htmlFor="banner_desc" className="block text-xs font-bold text-slate-600 mb-1.5">
                                                Banner Description <span className="text-rose-500">*</span>
                                            </label>
                                            <textarea
                                                id="banner_desc"
                                                rows="2"
                                                value={bannerData.description}
                                                onChange={(e) => setBannerData('description', e.target.value)}
                                                placeholder="e.g. Get up to 60% off on engineering textbook bundles & exam study guides. Checked for absolute quality."
                                                className="w-full rounded-lg border border-slate-200 focus:border-primary/50 focus:ring-primary/10 bg-white py-2 px-3 text-xs text-slate-700 placeholder-slate-405 transition-all duration-200 focus:ring-2 focus:outline-none"
                                                required
                                            />
                                            {bannerErrors.description && (
                                                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{bannerErrors.description}</p>
                                            )}
                                        </div>

                                        {/* Badge */}
                                        <div>
                                            <label htmlFor="banner_badge" className="block text-xs font-bold text-slate-600 mb-1.5">
                                                Badge Text
                                            </label>
                                            <input
                                                id="banner_badge"
                                                type="text"
                                                value={bannerData.badge}
                                                onChange={(e) => setBannerData('badge', e.target.value)}
                                                placeholder="e.g. Special Offer (Default: Special Offer)"
                                                className="w-full rounded-lg border border-slate-200 focus:border-primary/50 focus:ring-primary/10 bg-white py-2 px-3 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none"
                                            />
                                        </div>

                                        {/* Button Text */}
                                        <div>
                                            <label htmlFor="banner_btn_text" className="block text-xs font-bold text-slate-600 mb-1.5">
                                                Button Label
                                            </label>
                                            <input
                                                id="banner_btn_text"
                                                type="text"
                                                value={bannerData.btnText}
                                                onChange={(e) => setBannerData('btnText', e.target.value)}
                                                placeholder="e.g. Shop Now (Default: Browse Collection)"
                                                className="w-full rounded-lg border border-slate-200 focus:border-primary/50 focus:ring-primary/10 bg-white py-2 px-3 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none"
                                            />
                                        </div>

                                        {/* Button Link */}
                                        <div className="sm:col-span-2">
                                            <label htmlFor="banner_btn_link" className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                                                <span>Button Target Link</span>
                                                <LinkIcon className="h-3 w-3 text-slate-400" />
                                            </label>
                                            <input
                                                id="banner_btn_link"
                                                type="text"
                                                value={bannerData.btnLink}
                                                onChange={(e) => setBannerData('btnLink', e.target.value)}
                                                placeholder="e.g. #featured-books or /seller/register (Default: #featured-books)"
                                                className="w-full rounded-lg border border-slate-200 focus:border-primary/50 focus:ring-primary/10 bg-white py-2 px-3 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    {/* Action Button */}
                                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                                        <button
                                            type="submit"
                                            disabled={bannerProcessing}
                                            className="inline-flex h-9 px-5 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 hover:bg-primary/95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                        >
                                            {bannerProcessing ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <Plus className="h-4 w-4" />
                                            )}
                                            <span>{bannerProcessing ? 'Uploading Banner...' : 'Add Banner'}</span>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

SettingsPage.layout = AdminLayout;
