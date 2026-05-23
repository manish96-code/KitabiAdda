import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import {
    BookOpen,
    Plus,
    Search,
    Filter,
    Eye,
    Edit3,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Package,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    FileText,
    Image as ImageIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Index({ books = { data: [], links: [], current_page: 1, last_page: 1, total: 0 }, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');

    // Debounced search
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(route('seller.books.index'), {
                search: search || undefined,
                status: statusFilter !== 'all' ? statusFilter : undefined,
            }, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 400);
        return () => clearTimeout(timeout);
    }, [search, statusFilter]);

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(value);
    };

    const getStatusBadge = (status) => {
        const styles = {
            active: 'bg-emerald-50 text-emerald-700 border border-emerald-200/50',
            inactive: 'bg-slate-100 text-slate-500 border border-slate-200/50',
            draft: 'bg-amber-50 text-amber-700 border border-amber-200/50',
            sold_out: 'bg-rose-50 text-rose-600 border border-rose-200/50',
        };
        const labels = {
            active: 'Active',
            inactive: 'Inactive',
            draft: 'Draft',
            sold_out: 'Sold Out',
        };
        return (
            <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${styles[status] || styles.draft}`}>
                {labels[status] || status}
            </span>
        );
    };

    const getStockBadge = (stock) => {
        if (stock === 0) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-rose-50 text-rose-600 border border-rose-200/50">
                    <XCircle className="h-3 w-3" /> Out
                </span>
            );
        }
        if (stock <= 5) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200/50 animate-pulse">
                    <AlertTriangle className="h-3 w-3" /> {stock} Left
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                <CheckCircle2 className="h-3 w-3" /> {stock}
            </span>
        );
    };

    const getConditionLabel = (condition) => {
        const labels = {
            new: 'New',
            like_new: 'Like New',
            good: 'Good',
            fair: 'Fair',
            poor: 'Poor',
        };
        return labels[condition] || condition;
    };

    const getCoverImage = (book) => {
        const cover = book.images?.find(img => img.is_cover);
        if (cover) return `/storage/${cover.image_path}`;
        const first = book.images?.[0];
        if (first) return `/storage/${first.image_path}`;
        return null;
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <Head title="My Books - KitabiAdda" />

            {/* ─── HEADER ROW ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                    <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-primary" />
                        My Book Listings
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                        Manage your entire book catalog — {books.total} total listing{books.total !== 1 ? 's' : ''}
                    </p>
                </div>
                <Link
                    href={route('seller.books.create')}
                    className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 transition-all duration-200 hover:bg-opacity-95"
                >
                    <Plus className="h-4 w-4" />
                    <span>Add New Book</span>
                </Link>
            </div>

            {/* ─── SEARCH & FILTERS ─── */}
            <div className="flex flex-col sm:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Search className="h-3.5 w-3.5" />
                    </div>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by title, author, or ISBN..."
                        className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-700 placeholder-slate-400 transition-colors focus:border-primary focus:outline-none"
                    />
                </div>

                {/* Status Filter */}
                <div className="flex items-center gap-2">
                    <Filter className="h-3.5 w-3.5 text-slate-400" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white py-2 px-3 text-xs text-slate-700 transition-colors focus:border-primary focus:outline-none min-w-[130px]"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="draft">Draft</option>
                        <option value="inactive">Inactive</option>
                        <option value="sold_out">Sold Out</option>
                    </select>
                </div>
            </div>

            {/* ─── BOOKS TABLE ─── */}
            {books.data.length > 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50/50 text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                                    <th className="px-5 py-3.5">Book</th>
                                    <th className="px-5 py-3.5">Category</th>
                                    <th className="px-5 py-3.5">Condition</th>
                                    <th className="px-5 py-3.5">Price</th>
                                    <th className="px-5 py-3.5">Stock</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-600">
                                {books.data.map((book) => {
                                    const coverUrl = getCoverImage(book);
                                    return (
                                        <tr key={book.id} className="hover:bg-slate-50/50 transition-colors">
                                            {/* Book Info with Thumbnail */}
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-14 w-10 rounded-md overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 shadow-xs">
                                                        {coverUrl ? (
                                                            <img
                                                                src={coverUrl}
                                                                alt={book.title}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <ImageIcon className="h-4 w-4 text-slate-300" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-slate-800 truncate max-w-[200px] leading-snug">
                                                            {book.title}
                                                        </p>
                                                        <p className="text-[10px] text-slate-400 truncate max-w-[200px] mt-0.5">
                                                            by {book.author}
                                                            {book.publisher && <> • {book.publisher}</>}
                                                        </p>
                                                        {(book.isbn_13 || book.isbn_10) && (
                                                            <p className="text-[9px] text-slate-350 font-mono mt-0.5">
                                                                ISBN: {book.isbn_13 || book.isbn_10}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Category */}
                                            <td className="px-5 py-3.5">
                                                <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-600">
                                                    {book.category?.name || '—'}
                                                </span>
                                            </td>

                                            {/* Condition */}
                                            <td className="px-5 py-3.5">
                                                <span className="text-[10px] font-semibold text-slate-600">
                                                    {getConditionLabel(book.condition)}
                                                </span>
                                                {book.language && (
                                                    <span className="block text-[9px] text-slate-400 mt-0.5">
                                                        {book.language}
                                                    </span>
                                                )}
                                            </td>

                                            {/* Price */}
                                            <td className="px-5 py-3.5">
                                                <p className="font-extrabold text-slate-800">
                                                    {formatCurrency(book.selling_price)}
                                                </p>
                                                {book.mrp > book.selling_price && (
                                                    <p className="text-[10px] text-slate-400 line-through mt-0.5">
                                                        {formatCurrency(book.mrp)}
                                                    </p>
                                                )}
                                            </td>

                                            {/* Stock */}
                                            <td className="px-5 py-3.5">
                                                {getStockBadge(book.stock)}
                                            </td>

                                            {/* Status */}
                                            <td className="px-5 py-3.5">
                                                {getStatusBadge(book.status)}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-5 py-3.5 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        onClick={() => toast.success(`Viewing details for "${book.title}"`)}
                                                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors cursor-pointer"
                                                        title="View Details"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => toast.success(`Edit mode for "${book.title}"`)}
                                                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-primary transition-colors cursor-pointer"
                                                        title="Edit Book"
                                                    >
                                                        <Edit3 className="h-3.5 w-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => toast.error(`Delete action for "${book.title}" (not implemented)`)}
                                                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 bg-white text-rose-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                                                        title="Delete Book"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* ─── PAGINATION ─── */}
                    {books.last_page > 1 && (
                        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50/30">
                            <p className="text-[10px] font-semibold text-slate-400">
                                Page {books.current_page} of {books.last_page} • {books.total} total books
                            </p>
                            <div className="flex items-center gap-1">
                                {books.links.map((link, index) => {
                                    if (!link.url) return null;

                                    let label = link.label;
                                    const isPrev = label.includes('Previous');
                                    const isNext = label.includes('Next');

                                    return (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            preserveState
                                            preserveScroll
                                            className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-md text-[10px] font-bold transition-colors ${
                                                link.active
                                                    ? 'bg-primary text-white shadow-sm'
                                                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                            }`}
                                        >
                                            {isPrev ? <ChevronLeft className="h-3.5 w-3.5" /> : isNext ? <ChevronRight className="h-3.5 w-3.5" /> : <span dangerouslySetInnerHTML={{ __html: label }} />}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                /* ─── EMPTY STATE ─── */
                <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/30 p-12 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="h-16 w-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                        <BookOpen className="h-8 w-8" />
                    </div>
                    <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-slate-700">
                            {search || statusFilter !== 'all' ? 'No books match your filters' : 'No books listed yet'}
                        </h3>
                        <p className="text-xs text-slate-400 max-w-sm">
                            {search || statusFilter !== 'all'
                                ? 'Try adjusting your search query or status filter to find your books.'
                                : 'Start building your digital bookstore by adding your first book listing. It only takes a minute!'
                            }
                        </p>
                    </div>
                    {!(search || statusFilter !== 'all') && (
                        <Link
                            href={route('seller.books.create')}
                            className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 transition-all duration-200"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Add Your First Book</span>
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}

Index.layout = SellerLayout;
