import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import Searchbar from '@/components/Searchbar';
import PageHeader from '@/components/PageHeader';
import {
    Users,
    ChevronLeft,
    ChevronRight,
    BookOpen,
    Hash,
    User,
    FileText
} from 'lucide-react';

export default function Index({ authors = { data: [], links: [], current_page: 1, last_page: 1, total: 0 }, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    // Debounced search logic
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(route('admin.authors'), {
                search: search || undefined,
            }, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 400);
        return () => clearTimeout(timeout);
    }, [search]);

    // Generate initials for placeholder avatar
    const getInitials = (name) => {
        if (!name) return 'A';
        const parts = name.trim().split(/\s+/);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    // Pastel gradient background for authors without a photo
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

    return (
        <div className="space-y-4 animate-fade-in">
            <Head title="Authors Catalog - Admin" />

            {/* ─── HEADER ROW ─── */}
            <PageHeader
                title="Authors Catalog"
                subtitle={`View and manage registered authors — ${authors.total} total author${authors.total !== 1 ? 's' : ''}`}
                icon={User}
                border={true}
            />

            {/* ─── SEARCH & STATS BAR ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200/60 pb-3">
                <Searchbar
                    placeholder="Search authors by name or biography..."
                    value={search}
                    onChange={setSearch}
                    onClear={() => setSearch('')}
                    size="md"
                    className="max-w-md w-full"
                />

                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold px-1">
                    <Users className="h-4 w-4 text-indigo-500" />
                    <span>Total Authors: {authors.total}</span>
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
                                                    <span className="text-xs font-bold text-slate-800 hover:text-primary transition-colors block">
                                                        {author.name}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Biography / About */}
                                        <td className="px-5 py-3.5 max-w-sm">
                                            <span className="text-xs text-slate-500 leading-relaxed block line-clamp-2" title={author.about}>
                                                {author.about || <span className="italic text-slate-350">No biography details provided.</span>}
                                            </span>
                                        </td>



                                        {/* Books Count Badge */}
                                        <td className="px-5 py-3.5 text-center">
                                            <Link
                                                href={route('admin.books', { search: author.name })}
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all border ${
                                                    author.books_count > 0
                                                        ? 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100/70'
                                                        : 'bg-slate-100 text-slate-400 border-slate-200/50 hover:bg-slate-200/50'
                                                }`}
                                            >
                                                <BookOpen className="h-3 w-3" />
                                                {author.books_count}
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* ─── PAGINATION ─── */}
                    {authors.last_page > 1 && (
                        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50/30">
                            <p className="text-[10px] font-semibold text-slate-400">
                                Page {authors.current_page} of {authors.last_page} • {authors.total} total authors
                            </p>
                            <div className="flex items-center gap-1">
                                {authors.links.map((link, index) => {
                                    const isPrev = index === 0;
                                    const isNext = index === authors.links.length - 1;
                                    const isCurrent = link.active;

                                    return (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            preserveState
                                            preserveScroll
                                            disabled={!link.url}
                                            className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-md text-[10px] font-bold transition-colors ${
                                                !link.url
                                                    ? 'text-slate-350 bg-slate-50/50 border border-slate-200/50 cursor-not-allowed pointer-events-none'
                                                    : isCurrent
                                                    ? 'bg-primary text-white border border-primary'
                                                    : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                                            }`}
                                        >
                                            {isPrev ? <ChevronLeft className="h-3.5 w-3.5" /> :
                                             isNext ? <ChevronRight className="h-3.5 w-3.5" /> :
                                             <span dangerouslySetInnerHTML={{ __html: link.label }} />}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    )}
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
                                : 'Registered authors will automatically appear here as sellers upload their books.'
                            }
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

Index.layout = (page) => <AdminLayout children={page} noCard={true} />;
