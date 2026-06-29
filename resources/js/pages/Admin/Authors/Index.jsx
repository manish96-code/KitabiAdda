import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import Searchbar from '@/components/Searchbar';
import PageHeader from '@/components/PageHeader';
import EditButton from '@/components/EditButton';
import DeleteButton from '@/components/DeleteButton';
import ConfirmModal from '@/components/ConfirmModal';
import {
    BookOpen,
    Hash,
    User,
    Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Pagination from '@/components/Pagination';

export default function Index({ 
    authors = { data: [], links: [], current_page: 1, last_page: 1, total: 0 }, 
    filters = {} 
}) {
    const [search, setSearch] = useState(typeof filters.search === 'string' ? filters.search : '');
    const [filter, setFilter] = useState(typeof filters.filter === 'string' ? filters.filter : 'newest');
    const [deleteItem, setDeleteItem] = useState(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    // Debounced search & filter logic
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(route('admin.authors'), {
                search: search || undefined,
                filter: filter !== 'newest' ? filter : undefined,
            }, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 400);
        return () => clearTimeout(timeout);
    }, [search, filter]);

    // Initials for avatar placeholder
    const getInitials = (name) => {
        if (!name) return 'A';
        const parts = name.trim().split(/\s+/);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    // Placeholder backgrounds
    const getPlaceholderBg = (name) => {
        if (!name) return 'from-indigo-400 to-indigo-500';
        const charCodeSum = name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
        const gradients = [
            'from-indigo-400 to-purple-500',
            'from-teal-400 to-emerald-500',
            'from-rose-400 to-pink-500',
            'from-sky-400 to-blue-500',
            'from-amber-400 to-orange-500',
            'from-violet-400 to-fuchsia-500',
        ];
        return gradients[charCodeSum % gradients.length];
    };

    const handleDeleteClick = (author) => {
        setDeleteItem(author);
        setIsDeleteOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!deleteItem) return;
        router.delete(route('admin.authors.delete', deleteItem.id), {
            preserveScroll: true,
            onSuccess: () => {
                setIsDeleteOpen(false);
                setDeleteItem(null);
            },
            onError: () => toast.error('Failed to delete author.'),
        });
    };

    return (
        <div className="space-y-4 animate-fade-in">
            <Head title="Authors Catalog - Admin" />

            {/* ─── HEADER ROW ─── */}
            <PageHeader
                title="Authors Catalog"
                subtitle={`View and manage registered authors — ${authors.total} total author${authors.total !== 1 ? 's' : ''}`}
                icon={User}
                border={true}
                actions={
                    <Link
                        href={route('admin.authors.create')}
                        className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 transition-all duration-200 hover:bg-primary/95 cursor-pointer text-center"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Add Author</span>
                    </Link>
                }
            />

            {/* ─── SEARCH & STATS BAR ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200/60 pb-3">
                {/* Left Side: Searchbar */}
                <div className="flex-1 max-w-md">
                    <Searchbar
                        placeholder="Search authors by name or biography..."
                        value={search}
                        onChange={setSearch}
                        onClear={() => setSearch('')}
                        size="md"
                        className="w-full"
                    />
                </div>

                {/* Right Side: Filter Dropdown */}
                <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white py-1.5 px-3 text-xs font-bold text-slate-600 transition-all focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20 shrink-0 cursor-pointer h-[34px]"
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="books_high">Most Books</option>
                        <option value="books_low">Least Books</option>
                    </select>
                </div>
            </div>

            {/* ─── TABLE VIEW ─── */}
            {authors.data.length > 0 ? (
                <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-white shadow-2xs">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/40">
                                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 capitalize tracking-wider w-16">
                                        <div className="flex items-center gap-1.5">
                                            <Hash className="h-3 w-3" />
                                            ID
                                        </div>
                                    </th>
                                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                        Author Details
                                    </th>
                                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                        Biography
                                    </th>
                                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 capitalize tracking-wider w-28 text-center">
                                        <div className="flex items-center justify-center gap-1">
                                            <BookOpen className="h-3 w-3" />
                                            Books
                                        </div>
                                    </th>
                                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 capitalize tracking-wider text-right w-24">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {authors.data.map((author) => (
                                    <tr key={author.id} className="hover:bg-slate-50/40 transition-colors duration-150">
                                        {/* ID */}
                                        <td className="px-5 py-3.5">
                                            <span className="text-xs font-bold text-slate-400">#{author.id}</span>
                                        </td>

                                        {/* Author Details (Photo + Name) */}
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-3">
                                                {author.photo ? (
                                                    <img
                                                        src={author.photo}
                                                        alt={author.name}
                                                        className="h-10 w-10 rounded-full object-cover border border-slate-100 shadow-2xs shrink-0"
                                                    />
                                                ) : (
                                                    <div className={`h-10 w-10 rounded-full bg-gradient-to-br ${getPlaceholderBg(author.name)} flex items-center justify-center text-xs font-bold text-white shadow-2xs shrink-0`}>
                                                        {getInitials(author.name)}
                                                    </div>
                                                )}
                                                <div>
                                                    <Link
                                                        href={route('admin.authors.edit', author.id)}
                                                        className="text-xs font-bold text-slate-800 hover:text-primary transition-colors block cursor-pointer"
                                                    >
                                                        {author.name}
                                                    </Link>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Biography / About */}
                                        <td className="px-5 py-3.5 max-w-sm">
                                            <span className="text-xs text-slate-500 leading-relaxed block truncate" title={author.about}>
                                                {author.about || <span className="italic text-slate-350">No biography details provided.</span>}
                                            </span>
                                        </td>

                                        {/* Books Count Badge */}
                                        <td className="px-5 py-3.5 text-center">
                                            <Link
                                                href={route('admin.books', { search: author.name })}
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all border ${author.books_count > 0
                                                    ? 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100/70'
                                                    : 'bg-slate-100 text-slate-400 border-slate-200/50 hover:bg-slate-200/50'
                                                    }`}
                                            >
                                                <BookOpen className="h-3 w-3" />
                                                {author.books_count}
                                            </Link>
                                        </td>

                                        {/* Actions */}
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <EditButton 
                                                    href={route('admin.authors.edit', author.id)}
                                                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-primary transition-colors cursor-pointer"
                                                    title="Edit Author" 
                                                />
                                                <DeleteButton onClick={() => handleDeleteClick(author)} title="Delete Author" />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <Pagination meta={authors} label="authors" />
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 border border-slate-200/80 bg-white rounded-lg shadow-2xs">
                    <div className="h-16 w-16 rounded-lg bg-indigo-50 flex items-center justify-center">
                        <User className="h-8 w-8 text-indigo-400" />
                    </div>
                    <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-slate-700">
                            {search ? 'No authors match your search' : 'No authors registered yet'}
                        </h3>
                        <p className="text-xs text-slate-400 max-w-sm">
                            {search
                                ? 'Try adjusting your search query to find your authors.'
                                : 'Create your first author to begin adding books to your store.'
                            }
                        </p>
                    </div>
                    {!search && (
                        <Link
                            href={route('admin.authors.create')}
                            className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 transition-all duration-200 hover:bg-primary/95 cursor-pointer text-center"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Add First Author</span>
                        </Link>
                    )}
                </div>
            )}

            {/* ─── CONFIRM DELETE MODAL ─── */}
            <ConfirmModal
                isOpen={isDeleteOpen}
                onClose={() => setIsDeleteOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Delete Author"
                message={
                    deleteItem?.books_count > 0 
                        ? `Warning: The author "${deleteItem.name}" has ${deleteItem.books_count} book(s) linked to them. Deleting this author will permanently delete all these books.`
                        : `Are you sure you want to delete the author "${deleteItem?.name}"?`
                }
                confirmText="Delete"
                cancelText="Cancel"
            />
        </div>
    );
}

Index.layout = (page) => <AdminLayout children={page} noCard={true} />;
