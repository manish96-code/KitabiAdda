import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import {
    ArrowLeft,
    User,
    Save,
    Loader2,
    Camera,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile({ author = null }) {
    const isEdit = !!author;
    const [photoPreview, setPhotoPreview] = useState(author?.photo || null);

    const { data, setData, post, processing, errors } = useForm({
        name: author?.name || '',
        about: author?.about || '',
        photo: null,
    });

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('photo', file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEdit) {
            post(route('admin.authors.save', author.id), {
                onError: () => toast.error('Please fix the errors below.'),
            });
        } else {
            post(route('admin.authors.save'), {
                onError: () => toast.error('Please fix the errors below.'),
            });
        }
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
            <Head title={isEdit ? `Edit Author Profile: ${author.name} - Admin` : 'Add New Author - Admin'} />

            {/* ─── BACK LINK ─── */}
            <Link
                href={route('admin.authors')}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-primary transition-all duration-200 group"
            >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to Authors Catalog</span>
            </Link>

            {/* ─── MAIN LAYOUT ─── */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-3xs overflow-hidden">
                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/40">
                    <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center border ${
                            isEdit 
                                ? 'bg-amber-50 border-amber-100 text-amber-600' 
                                : 'bg-primary/10 border-primary/20 text-primary'
                        }`}>
                            <User className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-extrabold text-slate-800 tracking-tight">
                                {isEdit ? 'Author Profile' : 'Add New Author'}
                            </h2>
                            <p className="text-xs text-slate-400 mt-0.5">
                                {isEdit ? `Manage and update details for "${author.name}"` : 'Create a new author profile in the catalog'}
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Left Side: Avatar / Photo Management */}
                        <div className="flex flex-col items-center space-y-4 border-r border-slate-100 md:pr-8 py-2">
                            <div className="relative group shrink-0">
                                {photoPreview ? (
                                    <img
                                        src={photoPreview}
                                        alt="Preview"
                                        className="h-32 w-32 rounded-full object-cover border-2 border-slate-200 shadow-md transition group-hover:opacity-85"
                                    />
                                ) : (
                                    <div className="h-32 w-32 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 text-slate-400">
                                        <User className="h-14 w-14 stroke-[1.2]" />
                                    </div>
                                )}
                                <label
                                    htmlFor="photo-upload"
                                    className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                >
                                    <Camera className="h-6 w-6" />
                                </label>
                            </div>

                            <input
                                id="photo-upload"
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoChange}
                                className="hidden"
                            />
                            {errors.photo && (
                                <p className="text-[10px] font-semibold text-rose-500 mt-1">{errors.photo}</p>
                            )}
                        </div>

                        {/* Right Side: Profile Details Form Inputs */}
                        <div className="md:col-span-2 space-y-5">
                            {/* Author Name */}
                            <div>
                                <label htmlFor="name" className="block text-xs font-bold text-slate-655 mb-1.5">
                                    Author Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. William Shakespeare, J.K. Rowling..."
                                    className={`w-full rounded-lg border ${
                                        errors.name 
                                            ? 'border-rose-300 focus:border-rose-450 focus:ring-rose-100' 
                                            : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                    } bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition focus:ring-2 focus:outline-hidden focus:ring-primary/15`}
                                    autoFocus={!isEdit}
                                />
                                {errors.name && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.name}</p>
                                )}
                            </div>

                            {/* Biography / About */}
                            <div>
                                <label htmlFor="about" className="block text-xs font-bold text-slate-655 mb-1.5">
                                    Biography / About
                                </label>
                                <textarea
                                    id="about"
                                    rows="6"
                                    value={data.about}
                                    onChange={(e) => setData('about', e.target.value)}
                                    placeholder="Write a brief introduction, description, or background details about the author..."
                                    className={`w-full rounded-lg border ${
                                        errors.about 
                                            ? 'border-rose-300 focus:border-rose-450 focus:ring-rose-100' 
                                            : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                    } bg-white py-2.5 px-4 text-sm text-slate-700 placeholder-slate-400 transition focus:ring-2 focus:outline-hidden focus:ring-primary/15 resize-none`}
                                />
                                {errors.about && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{errors.about}</p>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                                <Link
                                    href={route('admin.authors')}
                                    className="inline-flex h-9 px-4 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex h-9 px-5 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 hover:bg-primary/95 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {processing ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Save className="h-4 w-4" />
                                    )}
                                    <span>{processing ? 'Saving...' : (isEdit ? 'Save Changes' : 'Add Author')}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

Profile.layout = (page) => <AdminLayout children={page} noCard={true} />;
