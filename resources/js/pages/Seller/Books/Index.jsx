import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import Searchbar from '@/components/Searchbar';
import PageHeader from '@/components/PageHeader';
import ViewButton from '@/components/ViewButton';
import EditButton from '@/components/EditButton';
import DeleteButton from '@/components/DeleteButton';
import ConfirmModal from '@/components/ConfirmModal';
import {
    BookOpen,
    Plus,
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    Package,
    FileText,
    Image as ImageIcon,
} from 'lucide-react';

export default function Index({ books = { data: [], links: [], current_page: 1, last_page: 1, total: 0 }, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [bookToDelete, setBookToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeleteRequest = (book) => {
        setBookToDelete(book);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = () => {
        if (!bookToDelete) return;
        setIsDeleting(true);
        router.delete(route('seller.books.destroy', bookToDelete.id), {
            onSuccess: () => {
                setDeleteModalOpen(false);
                setBookToDelete(null);
                setIsDeleting(false);
            },
            onError: () => {
                setIsDeleting(false);
            }
        });
    };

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
        };
        const labels = {
            active: 'Active',
            inactive: 'Inactive',
            draft: 'Draft',
        };
        return (
            <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${styles[status] || styles.draft}`}>
                {labels[status] || status}
            </span>
        );
    };


    const getCoverImage = (book) => {
        const cover = book.images?.find(img => img.is_cover);
        if (cover) return cover.image_path.startsWith('http') ? cover.image_path : `/storage/${cover.image_path}`;
        const first = book.images?.[0];
        if (first) return first.image_path.startsWith('http') ? first.image_path : `/storage/${first.image_path}`;
        return null;
    };

    return (
        <div className="space-y-4 animate-fade-in">
            <Head title="My Books - KitabiAdda" />

            <PageHeader
                title="My Book Listings"
                subtitle={`Manage your entire book catalog — ${books.total} total listing${books.total !== 1 ? 's' : ''}`}
                icon={BookOpen}
                iconBg="bg-primary/10"
                iconColor="text-primary"
                actions={
                    <Link
                        href={route('seller.books.create')}
                        className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 transition-all duration-200 hover:bg-opacity-95"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Add New Book</span>
                    </Link>
                }
            />

            {/* ─── SEARCH & FILTERS ─── */}
            <div className="flex flex-col sm:flex-row gap-3">
                <Searchbar
                    placeholder="Search by title, author, or ISBN..."
                    value={search}
                    onChange={setSearch}
                    onClear={() => setSearch('')}
                    focusClass="focus:border-primary focus:ring-primary"
                    className="relative flex-1"
                />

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
                    </select>
                </div>
            </div>

            {/* ─── BOOKS TABLE ─── */}
            {books.data.length > 0 ? (
                <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                    <div className="overflow-x-auto md:overflow-visible">
                        <table className="w-full border-collapse text-left text-xs block md:table">
                            <thead className="hidden md:table-header-group">
                                <tr className="border-b border-slate-200 bg-slate-50/50 text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                                    <th className="px-4 py-2.5">Book</th>
                                    <th className="px-4 py-2.5">Category</th>
                                    <th className="px-4 py-2.5">Condition</th>
                                    <th className="px-4 py-2.5">Price</th>
                                    <th className="px-4 py-2.5">Stock</th>
                                    <th className="px-4 py-2.5">Status</th>
                                    <th className="px-4 py-2.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-600 block md:table-row-group">
                                {books.data.map((book) => {
                                    const coverUrl = getCoverImage(book);
                                    return (
                                        <tr key={book.id} className="hover:bg-slate-50/50 transition-colors flex flex-col md:table-row p-4 md:p-0 border-b border-slate-100 md:border-b-0 space-y-3 md:space-y-0">
                                            {/* Book Info with Thumbnail */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-2.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-14 w-10 rounded-md overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0">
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
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <p className="font-bold text-slate-800 truncate max-w-[200px] leading-snug first-letter:uppercase">
                                                                {book.title}
                                                            </p>
                                                            {/* Status Badge on Mobile */}
                                                            <div className="md:hidden shrink-0">
                                                                {getStatusBadge(book.status)}
                                                            </div>
                                                        </div>
                                                        <p className="text-[10px] text-slate-400 truncate max-w-[200px] mt-0.5 capitalize">
                                                            by {book.author?.name || book.author}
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

                                            {/* Category & Condition & Stock on Mobile */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-2.5">
                                                <div className="flex flex-wrap items-center gap-2 md:block">
                                                    <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-600">
                                                        {book.category?.name || '—'}
                                                    </span>
                                                    
                                                    {/* Condition badge on mobile only */}
                                                    <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/50 text-[10px] font-semibold text-slate-500 capitalize md:hidden">
                                                        {book.condition}
                                                    </span>

                                                     {/* Stock badge on mobile only */}
                                                     <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/50 text-[10px] font-bold text-slate-600 md:hidden">
                                                         <span className="text-[9px] font-medium text-slate-400 uppercase">Stock:</span> {book.stock}
                                                     </span>
                                                </div>
                                            </td>

                                            {/* Condition - Desktop Only */}
                                            <td className="hidden md:table-cell px-4 py-2.5">
                                                <span className="text-[10px] font-semibold text-slate-600 capitalize">
                                                    {book.condition}
                                                </span>
                                            </td>

                                            {/* Price */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-2.5">
                                                <div className="flex items-baseline gap-1.5 md:block">
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider md:hidden">Price:</span>
                                                    <span className="font-extrabold text-slate-800 text-xs md:text-xs">
                                                        {formatCurrency(book.selling_price)}
                                                    </span>
                                                    {book.mrp > book.selling_price && (
                                                        <span className="text-[10px] text-slate-400 line-through md:block md:mt-0.5">
                                                            {formatCurrency(book.mrp)}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                             {/* Stock - Desktop Only */}
                                             <td className="hidden md:table-cell px-4 py-2.5">
                                                 <span className="text-xs font-bold text-slate-700">{book.stock}</span>
                                             </td>

                                            {/* Status - Desktop Only */}
                                            <td className="hidden md:table-cell px-4 py-2.5">
                                                {getStatusBadge(book.status)}
                                            </td>

                                            {/* Actions */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-2.5 text-right border-t border-slate-100 pt-2.5 md:border-t-0 md:pt-0">
                                                <div className="flex items-center justify-end gap-2">
                                                    <ViewButton 
                                                        href={route('seller.books.show', book.id)}
                                                        className="inline-flex h-8 w-8 md:h-7 md:w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors cursor-pointer"
                                                    />
                                                    <EditButton 
                                                        href={route('seller.books.edit', book.id)}
                                                        className="inline-flex h-8 w-8 md:h-7 md:w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-primary transition-colors cursor-pointer"
                                                    />
                                                    <DeleteButton 
                                                        onClick={() => handleDeleteRequest(book)}
                                                        className="inline-flex h-8 w-8 md:h-7 md:w-7 items-center justify-center rounded-md border border-rose-200 bg-white text-rose-450 hover:bg-rose-50 hover:text-rose-605 transition-colors cursor-pointer"
                                                    />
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
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-100 bg-slate-50/30">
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
                                            className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-md text-[10px] font-bold transition-colors ${link.active
                                                ? 'bg-primary text-white'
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
                <div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50/30 p-12 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="h-16 w-16 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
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
                            className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 transition-all duration-200"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Add Your First Book</span>
                        </Link>
                    )}
                </div>
            )}

            <ConfirmModal
                isOpen={deleteModalOpen}
                onClose={() => !isDeleting && setDeleteModalOpen(false)}
                onConfirm={handleDeleteConfirm}
                title="Delete Book Listing"
                message={`Are you sure you want to delete "${bookToDelete?.title || 'this book'}"? This action is permanent and cannot be undone.`}
                confirmText="Yes, Delete"
                cancelText="Keep Book"
                isProcessing={isDeleting}
            />
        </div>
    );
}

Index.layout = (page) => <SellerLayout children={page} noCard={true} />;
