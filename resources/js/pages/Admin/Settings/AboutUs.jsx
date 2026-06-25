import React from 'react';
import { useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import SettingsLayout from '@/layouts/SettingsLayout';
import { FileText, Save, Loader2 } from 'lucide-react';

export default function AboutUsSettings({ settings }) {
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
        banners: settings?.banners || []
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.settings.save'));
    };

    return (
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
    );
}

AboutUsSettings.layout = (page) => (
    <AdminLayout>
        <SettingsLayout activeTab="about">{page}</SettingsLayout>
    </AdminLayout>
);
