import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import {
    ArrowLeft,
    Save,
    Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Edit({ category, parentCategories = [] }) {
    const { data, setData, put, processing, errors } = useForm({
        name: category.name || '',
        parent_id: category.parent_id || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.categories.update', category.id), {
            onError: () => toast.error('Please fix the errors below.'),
        });
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-xl mx-auto">
            <Head title={`Edit: ${category.name} - Admin`} />

            {/* ─── BACK LINK ─── */}
            <Link
                href={route('admin.categories.index')}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-primary transition-all duration-200 group"
            >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to Categories</span>
            </Link>

            {/* ─── FORM CARD ─── */}
            <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center">
                            <Save className="h-5 w-5 text-amber-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-extrabold text-slate-800 tracking-tight">Edit Category</h2>
                            <p className="text-xs text-slate-400 mt-0.5">
                                Update details for <span className="font-semibold text-slate-600">"{category.name}"</span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div>
                        <label htmlFor="name" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Category Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                            id="name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="e.g. Fiction, Science, History..."
                            className={`w-full rounded-lg border ${errors.name ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/10'} bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                            autoFocus
                        />
                        {errors.name && (
                            <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.name}</p>
                        )}
                        <p className="mt-1.5 text-[10px] text-slate-400">
                            Current slug: <span className="font-mono font-semibold text-slate-500">{category.slug}</span> — will be updated automatically.
                        </p>
                    </div>

                    <div>
                        <label htmlFor="parent_id" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Parent Category (Optional)
                        </label>
                        <select
                            id="parent_id"
                            value={data.parent_id}
                            onChange={(e) => setData('parent_id', e.target.value)}
                            className={`w-full rounded-lg border ${errors.parent_id ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/10'} bg-white py-2.5 px-4 text-sm text-slate-700 transition-all duration-200 focus:ring-2 focus:outline-none`}
                        >
                            <option value="">None</option>
                            {parentCategories.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                        {errors.parent_id && (
                            <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.parent_id}</p>
                        )}
                        <p className="mt-1.5 text-[10px] text-slate-400">
                            Select a parent category if this is a subcategory.
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <Link
                            href={route('admin.categories.index')}
                            className="inline-flex h-9 px-4 items-center justify-center rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all duration-200"
                        >
                            Cancel
                        </Link>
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
                            <span>{processing ? 'Saving...' : 'Save Changes'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

Edit.layout = AdminLayout;

