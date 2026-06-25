import React, { useState, useEffect } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import toast from 'react-hot-toast';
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
    Plus,
    Trash2,
    Edit2,
    ArrowRight,
    ChevronLeft,
    ChevronRight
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

    const [editingIndex, setEditingIndex] = useState(null);
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [isSavingBanners, setIsSavingBanners] = useState(false);
    const [newBanner, setNewBanner] = useState({
        image: '',
        title: '',
        subtitle: '',
        badge: '',
        linkText: '',
        _preview: null
    });

    const handleFormFileChange = (file) => {
        if (!file) return;
        const previewUrl = URL.createObjectURL(file);
        setNewBanner(prev => {
            if (prev._preview && prev._preview.startsWith('blob:')) {
                URL.revokeObjectURL(prev._preview);
            }
            return { ...prev, image: file, _preview: previewUrl };
        });
    };

    const clearFormFile = () => {
        setNewBanner(prev => {
            if (prev._preview && prev._preview.startsWith('blob:')) {
                URL.revokeObjectURL(prev._preview);
            }
            return { ...prev, image: '', _preview: null };
        });
    };

    const updateFormBannerField = (field, value) => {
        setNewBanner(prev => ({ ...prev, [field]: value }));
    };

    const handleStartCreateBanner = () => {
        setIsAddingNew(true);
        setEditingIndex(null);
        setNewBanner({
            image: '',
            title: '',
            subtitle: '',
            badge: '',
            linkText: '',
            _preview: null
        });
        // Scroll to form smoothly after it has rendered
        setTimeout(() => {
            const formElement = document.getElementById('banner-form-panel');
            if (formElement) {
                formElement.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    };

    const saveBannersList = (nextBanners, successCallback) => {
        setIsSavingBanners(true);
        router.post(route('admin.settings.save'), {
            ...data,
            banners: nextBanners
        }, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                setIsSavingBanners(false);
                if (successCallback) {
                    successCallback();
                }
            },
            onError: (errors) => {
                setIsSavingBanners(false);
                const errorKeys = Object.keys(errors);
                if (errorKeys.length > 0) {
                    toast.error(errors[errorKeys[0]]);
                } else {
                    toast.error('Failed to save banners.');
                }
            }
        });
    };

    const handleAddBannerToList = () => {
        if (!newBanner.image) {
            toast.error('Banner Image is required');
            return;
        }
        const newBannerObj = {
            ...newBanner,
            key_id: `banner_new_${Date.now()}_${Math.random()}`
        };
        const nextBanners = [...data.banners, newBannerObj];
        setData('banners', nextBanners);

        saveBannersList(nextBanners, () => {
            setIsAddingNew(false);
            // Reset form
            setNewBanner({
                image: '',
                title: '',
                subtitle: '',
                badge: '',
                linkText: '',
                _preview: null
            });
        });
    };

    const handleStartEditBanner = (index) => {
        const banner = data.banners[index];
        setNewBanner({
            image: banner.image,
            title: banner.title || '',
            subtitle: banner.subtitle || '',
            badge: banner.badge || '',
            linkText: banner.linkText || '',
            _preview: banner._preview || (typeof banner.image === 'string' ? banner.image : null)
        });
        setEditingIndex(index);
        setIsAddingNew(false);
        // Scroll to form smoothly after it has rendered
        setTimeout(() => {
            const formElement = document.getElementById('banner-form-panel');
            if (formElement) {
                formElement.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    };

    const handleUpdateBannerInList = () => {
        if (!newBanner.image) {
            toast.error('Banner Image is required');
            return;
        }
        const updatedBanners = data.banners.map((b, idx) => {
            if (idx === editingIndex) {
                return {
                    ...b,
                    image: newBanner.image,
                    title: newBanner.title,
                    subtitle: newBanner.subtitle,
                    badge: newBanner.badge,
                    linkText: newBanner.linkText,
                    _preview: newBanner._preview
                };
            }
            return b;
        });
        setData('banners', updatedBanners);

        saveBannersList(updatedBanners, () => {
            setEditingIndex(null);
            // Reset form
            setNewBanner({
                image: '',
                title: '',
                subtitle: '',
                badge: '',
                linkText: '',
                _preview: null
            });
        });
    };

    const handleCancelEdit = () => {
        setEditingIndex(null);
        setIsAddingNew(false);
        setNewBanner({
            image: '',
            title: '',
            subtitle: '',
            badge: '',
            linkText: '',
            _preview: null
        });
    };

    const handleRemoveBannerFromList = (index) => {
        const banner = data.banners[index];
        if (banner && banner._preview && banner._preview.startsWith('blob:')) {
            URL.revokeObjectURL(banner._preview);
        }
        const nextBanners = data.banners.filter((_, i) => i !== index);
        setData('banners', nextBanners);
        if (editingIndex === index) {
            handleCancelEdit();
        } else if (editingIndex > index) {
            setEditingIndex(editingIndex - 1);
        }

        saveBannersList(nextBanners);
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
                            {/* ─── SECTION 1: CURRENT BANNERS LIST ─── */}
                            <div className="space-y-4">
                                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Active Slideshow Banners ({data.banners.length})</h3>
                                    {data.banners.length === 0 && (
                                        <span className="text-[10px] text-slate-400 font-semibold italic">No banners added yet</span>
                                    )}
                                </div>

                                {data.banners.length > 0 && (
                                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white shadow-2xs overflow-hidden">
                                        {data.banners.map((banner, index) => (
                                            <div 
                                                key={banner.key_id} 
                                                className={`flex items-center justify-between p-3.5 transition-all ${
                                                    editingIndex === index ? 'bg-indigo-50/30' : 'hover:bg-slate-50/50'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3.5 min-w-0">
                                                    {/* Mini Thumbnail */}
                                                    <div className="w-14 h-9 shrink-0 rounded-lg border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center shadow-3xs">
                                                        {banner._preview || (typeof banner.image === 'string' && banner.image) ? (
                                                            <img
                                                                src={banner._preview || banner.image}
                                                                alt="Banner Preview"
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <ImageIcon className="h-4.5 w-4.5 text-slate-350" />
                                                        )}
                                                    </div>
                                                    
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-1.5 flex-wrap">
                                                            <span className="text-xs font-bold text-slate-800">#{index + 1}</span>
                                                            <span className="text-xs font-extrabold text-slate-700 truncate max-w-[150px] sm:max-w-[240px]">
                                                                {banner.title || <span className="text-slate-350 italic">Untitled</span>}
                                                            </span>
                                                            {banner.badge && (
                                                                <span className="inline-flex items-center px-2 py-0.2 rounded text-[7px] font-black bg-indigo-50 text-indigo-700 border border-indigo-100 uppercase tracking-wider">
                                                                    {banner.badge}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-[10px] text-slate-400 truncate mt-0.5 max-w-[200px] sm:max-w-[320px]">
                                                            {banner.subtitle || <span className="italic">No description tagline</span>}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* List Actions */}
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleStartEditBanner(index)}
                                                        className={`inline-flex h-7 px-3.5 items-center justify-center gap-1 rounded-md border text-[10px] font-extrabold transition-all cursor-pointer ${
                                                            editingIndex === index 
                                                                ? 'bg-primary text-white border-primary shadow-xs' 
                                                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                                        }`}
                                                    >
                                                        <Edit2 className="h-3 w-3" />
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveBannerFromList(index)}
                                                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-red-100 bg-white hover:bg-red-50 text-red-600 transition-colors cursor-pointer shadow-3xs"
                                                        title="Remove Banner"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* ─── ADD NEW BANNER TRIGGER ─── */}
                            {!isAddingNew && editingIndex === null && (
                                <div className="pt-2">
                                    <button
                                        type="button"
                                        onClick={handleStartCreateBanner}
                                        className="w-full py-4 border-2 border-dashed border-slate-200 hover:border-primary/50 bg-white hover:bg-slate-50/50 rounded-xl text-xs font-bold text-slate-500 hover:text-primary transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer group shadow-3xs"
                                    >
                                        <Plus className="h-4.5 w-4.5 text-slate-400 group-hover:text-primary group-hover:scale-110 transition-all duration-200" />
                                        <span>Add New Banner</span>
                                    </button>
                                </div>
                            )}

                            {/* ─── SECTION 2: ADD / EDIT BANNER FORM PANEL ─── */}
                            {(isAddingNew || editingIndex !== null) && (
                                <div className="space-y-6 pt-2 animate-fade-in">
                                    {/* Live Banner Preview Mockup */}
                                    <div className="border border-slate-200 bg-slate-50/30 rounded-2xl p-4.5 space-y-3 shadow-2xs">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                                                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                                                {editingIndex !== null ? `Live Edit Preview (Banner #${editingIndex + 1})` : 'Live Creation Preview'}
                                            </span>
                                        </div>

                                        {/* Mini Homepage Slideshow Wrapper */}
                                        <div className="relative aspect-[3/1] w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shadow-sm flex flex-col justify-end p-4 md:p-8 text-white select-none">
                                            {/* Image background preview */}
                                            {newBanner.image ? (
                                                <div 
                                                    className="absolute inset-0 bg-cover bg-center transition-all duration-300" 
                                                    style={{ backgroundImage: `url('${newBanner._preview || (typeof newBanner.image === 'string' ? newBanner.image : '')}')` }} 
                                                />
                                            ) : (
                                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-slate-900 flex items-center justify-center">
                                                    <div className="text-center space-y-1 text-slate-400">
                                                        <ImageIcon className="h-6 w-6 mx-auto stroke-[1.2]" />
                                                        <span className="block text-[9px] font-semibold">Upload an image below to preview</span>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Gradient overlay */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent z-0" />

                                            {/* Text elements inside banner mockup */}
                                            <div className="relative z-10 max-w-md space-y-1 md:space-y-2 text-left animate-fade-in-up">
                                                {newBanner.badge && (
                                                    <span className="inline-block bg-amber-500 text-[8px] font-bold tracking-widest text-slate-950 px-2 py-0.5 rounded uppercase">
                                                        {newBanner.badge}
                                                    </span>
                                                )}
                                                <h2 className="text-xs md:text-lg font-extrabold tracking-tight font-serif leading-tight">
                                                    {newBanner.title || 'Your Banner Title'}
                                                </h2>
                                                <p className="text-[9px] md:text-xs text-slate-200 leading-normal line-clamp-2 max-w-sm font-medium">
                                                    {newBanner.subtitle || 'Your banner description tagline...'}
                                                </p>
                                                {newBanner.linkText && (
                                                    <button 
                                                        type="button"
                                                        className="inline-flex items-center gap-1 bg-white text-slate-900 px-2.5 py-1 rounded text-[8px] font-bold shadow-xs transition-all pointer-events-none"
                                                    >
                                                        {newBanner.linkText} →
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Add/Edit Input Form */}
                                    <div id="banner-form-panel" className="bg-slate-50/50 border border-slate-200 rounded-2xl p-5 space-y-4">
                                        <div className="border-b border-slate-200/80 pb-2.5 flex items-center justify-between">
                                            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                                                <Plus className="h-4 w-4 text-primary" />
                                                {editingIndex !== null ? `Edit Banner Details (Banner #${editingIndex + 1})` : 'Configure New Banner'}
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={handleCancelEdit}
                                                className="text-[10px] font-black text-rose-600 hover:underline uppercase tracking-wider cursor-pointer"
                                            >
                                                Cancel
                                            </button>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                                {/* Image Upload Input (8 columns) */}
                                                <div className="md:col-span-8 space-y-2">
                                                    <label className="block text-xs font-bold text-slate-600">Banner Image File <span className="text-rose-500">*</span></label>
                                                    <div className="flex gap-4 items-start">
                                                        {/* Upload File Input */}
                                                        <div className="flex-1">
                                                            <label className="border border-dashed border-slate-300 hover:border-primary/50 bg-white hover:bg-slate-50/50 rounded-xl p-4 text-center cursor-pointer flex flex-col items-center justify-center space-y-1.5 transition-all duration-200 relative group">
                                                                <input
                                                                    type="file"
                                                                    accept="image/*"
                                                                    onChange={(e) => handleFormFileChange(e.target.files[0])}
                                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                                />
                                                                <Upload className="h-4.5 w-4.5 text-slate-400 group-hover:text-primary transition-colors" />
                                                                <span className="text-xs font-bold text-slate-700 group-hover:text-primary transition-colors">
                                                                    {newBanner.image instanceof File ? 'Replace chosen file' : 'Choose banner file'}
                                                                </span>
                                                                <span className="text-[9px] text-slate-400 font-semibold">JPEG, PNG, WEBP, or GIF. Max 2MB.</span>
                                                            </label>
                                                        </div>

                                                        {/* File status */}
                                                        {newBanner.image instanceof File && (
                                                            <div className="flex flex-col items-center gap-1 bg-white border border-slate-200 p-2.5 rounded-xl shrink-0 shadow-3xs">
                                                                <div className="h-9 w-11 rounded border border-slate-100 overflow-hidden bg-slate-50 flex items-center justify-center">
                                                                    <img src={newBanner._preview} alt="Form preview" className="h-full w-full object-cover" />
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={clearFormFile}
                                                                    className="text-[9px] font-black text-red-600 hover:underline cursor-pointer uppercase tracking-wider"
                                                                >
                                                                    Clear
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* URL string option */}
                                                    <div className="space-y-1">
                                                        <label className="block text-[10px] font-semibold text-slate-400">Or provide public URL path</label>
                                                        <input
                                                            type="text"
                                                            disabled={newBanner.image instanceof File}
                                                            value={newBanner.image instanceof File ? '' : (newBanner.image || '')}
                                                            onChange={(e) => updateFormBannerField('image', e.target.value)}
                                                            placeholder="e.g. /images/homepage_promo_banner.png"
                                                            className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-primary/50 focus:ring-primary/10 focus:outline-none bg-white placeholder-slate-400 transition disabled:bg-slate-100/50 disabled:text-slate-400"
                                                        />
                                                    </div>
                                                </div>

                                                {/* Badge Tag Input (4 columns) */}
                                                <div className="md:col-span-4 space-y-1.5">
                                                    <label className="block text-xs font-bold text-slate-600">Badge Tag</label>
                                                    <input
                                                        type="text"
                                                        value={newBanner.badge || ''}
                                                        onChange={(e) => updateFormBannerField('badge', e.target.value)}
                                                        placeholder="e.g. Special Offer / 20% OFF"
                                                        className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-xs focus:border-primary/50 focus:ring-primary/10 focus:outline-none placeholder-slate-400 bg-white"
                                                    />
                                                </div>
                                            </div>

                                            {/* Heading & Button row */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-200/60 pt-3">
                                                <div className="space-y-1.5">
                                                    <label className="block text-xs font-bold text-slate-600">Banner Title</label>
                                                    <input
                                                        type="text"
                                                        value={newBanner.title || ''}
                                                        onChange={(e) => updateFormBannerField('title', e.target.value)}
                                                        placeholder="e.g. Monsoon Special Book Sale"
                                                        className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-xs focus:border-primary/50 focus:ring-primary/10 focus:outline-none placeholder-slate-400 bg-white"
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <label className="block text-xs font-bold text-slate-600">Button Text (CTA Text)</label>
                                                    <input
                                                        type="text"
                                                        value={newBanner.linkText || ''}
                                                        onChange={(e) => updateFormBannerField('linkText', e.target.value)}
                                                        placeholder="e.g. Shop Now / Explore Books"
                                                        className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-xs focus:border-primary/50 focus:ring-primary/10 focus:outline-none placeholder-slate-400 bg-white"
                                                    />
                                                </div>
                                            </div>

                                            {/* Tagline Subtitle Description */}
                                            <div className="space-y-1.5 border-t border-slate-200/60 pt-3">
                                                <label className="block text-xs font-bold text-slate-600">Banner Subtitle / Description</label>
                                                <textarea
                                                    rows="2.5"
                                                    value={newBanner.subtitle || ''}
                                                    onChange={(e) => updateFormBannerField('subtitle', e.target.value)}
                                                    placeholder="Provide a brief tagline about this event or promo category..."
                                                    className="w-full rounded-lg border border-slate-200 py-2.5 px-3 text-xs focus:border-primary/50 focus:ring-primary/10 focus:outline-none placeholder-slate-400 bg-white"
                                                />
                                            </div>

                                            {/* Action Buttons to Add/Update list */}
                                            <div className="flex justify-end gap-3 pt-2">
                                                <button
                                                    type="button"
                                                    disabled={isSavingBanners}
                                                    onClick={handleCancelEdit}
                                                    className="inline-flex h-8.5 px-4 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Cancel
                                                </button>
                                                {editingIndex !== null ? (
                                                    <button
                                                        type="button"
                                                        disabled={isSavingBanners}
                                                        onClick={handleUpdateBannerInList}
                                                        className="inline-flex h-8.5 px-4.5 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-xs hover:bg-primary/95 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {isSavingBanners ? (
                                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                        ) : (
                                                            <Save className="h-3.5 w-3.5" />
                                                        )}
                                                        <span>{isSavingBanners ? 'Saving Changes...' : 'Update Banner in List'}</span>
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        disabled={isSavingBanners}
                                                        onClick={handleAddBannerToList}
                                                        className="inline-flex h-8.5 px-5 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {isSavingBanners ? (
                                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                        ) : (
                                                            <Plus className="h-3.5 w-3.5" />
                                                        )}
                                                        <span>{isSavingBanners ? 'Saving Banner...' : 'Add Banner to List'}</span>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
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
