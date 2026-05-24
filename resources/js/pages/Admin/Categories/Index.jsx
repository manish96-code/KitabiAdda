import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import {
    Layers,
    Plus,
    Search,
    Edit3,
    Trash2,
    ChevronLeft,
    ChevronRight,
    BookOpen,
    Hash,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Index({ categories = { data: [], links: [], current_page: 1, last_page: 1, total: 0 }, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    // Debounced search
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(route('admin.categories.index'), {
                search: search || undefined,
            }, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 400);
        return () => clearTimeout(timeout);
    }, [search]);

    const handleDelete = (category) => {
        if (category.books_count > 0) {
            toast.error(`Cannot delete "${category.name}" — it has ${category.books_count} book(s) linked to it.`);
            return;
        }
        if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
            router.delete(route('admin.categories.delete', category.id), {
                preserveScroll: true,
                onSuccess: () => toast.success(`Category "${category.name}" deleted!`),
                onError: () => toast.error('Failed to delete category.'),
            });
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <Head title="Categories - Admin" />

            {/* ─── HEADER ROW ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                    <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                        <Layers className="h-5 w-5 text-indigo-600" />
                        Categories
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                        Manage book categories — {categories.total} total categor{categories.total !== 1 ? 'ies' : 'y'}
                    </p>
                </div>
                <Link
                    href={route('admin.categories.create')}
                    className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all duration-200 hover:bg-indigo-700"
                >
                    <Plus className="h-4 w-4" />
                    <span>Add Category</span>
                </Link>
            </div>

            {/* ─── SEARCH ─── */}
            <div className="max-w-md">
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Search className="h-4 w-4" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search categories by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-slate-700 placeholder-slate-400 transition-all duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                    />
                </div>
            </div>

            {/* ─── TABLE ─── */}
            {categories.data.length > 0 ? (
                <>
                    <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/40">
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            <div className="flex items-center gap-1.5">
                                                <Hash className="h-3 w-3" />
                                                ID
                                            </div>
                                        </th>
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            Category Name
                                        </th>
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            Slug
                                        </th>
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            <div className="flex items-center gap-1.5">
                                                <BookOpen className="h-3 w-3" />
                                                Books
                                            </div>
                                        </th>
                                        <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {categories.data.map((category) => (
                                        <tr key={category.id} className="hover:bg-slate-50/40 transition-colors duration-150">
                                            <td className="px-5 py-3.5">
                                                <span className="text-xs font-bold text-slate-400">#{category.id}</span>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <span className="text-xs font-bold text-slate-800">{category.name}</span>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-500 font-mono">
                                                    {category.slug}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                    category.books_count > 0
                                                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/50'
                                                        : 'bg-slate-100 text-slate-400 border border-slate-200/50'
                                                }`}>
                                                    <BookOpen className="h-3 w-3" />
                                                    {category.books_count}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Link
                                                        href={route('admin.categories.edit', category.id)}
                                                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-indigo-600 transition-colors cursor-pointer"
                                                        title="Edit Category"
                                                    >
                                                        <Edit3 className="h-3.5 w-3.5" />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(category)}
                                                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 bg-white text-rose-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                                                        title="Delete Category"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* ─── PAGINATION ─── */}
                        {categories.last_page > 1 && (
                            <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50/30">
                                <p className="text-[10px] font-semibold text-slate-400">
                                    Page {categories.current_page} of {categories.last_page} • {categories.total} total categories
                                </p>
                                <div className="flex items-center gap-1">
                                    {categories.links.map((link, index) => {
                                        if (!link.url) return null;

                                        const isPrev = index === 0;
                                        const isNext = index === categories.links.length - 1;
                                        const isCurrent = link.active;

                                        if (!isPrev && !isNext && !isCurrent) return null;

                                        return (
                                            <Link
                                                key={index}
                                                href={link.url}
                                                preserveState
                                                preserveScroll
                                                className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-md text-[10px] font-bold transition-colors ${
                                                    isCurrent
                                                        ? 'bg-indigo-600 text-white shadow-sm'
                                                        : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                                                }`}
                                            >
                                                {isPrev ? <ChevronLeft className="h-3.5 w-3.5" /> :
                                                 isNext ? <ChevronRight className="h-3.5 w-3.5" /> :
                                                 link.label}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                    <div className="h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center">
                        <Layers className="h-8 w-8 text-slate-300" />
                    </div>
                    <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-slate-700">
                            {search ? 'No categories match your search' : 'No categories created yet'}
                        </h3>
                        <p className="text-xs text-slate-400 max-w-sm">
                            {search
                                ? 'Try adjusting your search query to find your categories.'
                                : 'Start organizing your bookstore by creating your first category.'
                            }
                        </p>
                    </div>
                    {!search && (
                        <Link
                            href={route('admin.categories.create')}
                            className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all duration-200"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Create First Category</span>
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}

Index.layout = AdminLayout;
