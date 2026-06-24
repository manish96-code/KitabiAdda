import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import SellerProfile from '@/components/SellerProfile';
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';

const SellerShow = ({ seller, user, bookCount = 0, books = { data: [], links: [], current_page: 1, last_page: 1, total: 0 } }) => {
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
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto pb-12">
            <Head title={`${seller?.shop_name || 'Seller'} - Admin`} />

            {/* Back link */}
            <Link
                href={route('admin.sellers')}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-primary transition-all duration-200 group"
            >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to Sellers</span>
            </Link>

            {/* SellerProfile */}
            <SellerProfile
                seller={seller}
                user={user}
                profileUpdateUrl={route('admin.sellers.update', seller.id)}
                bookCount={bookCount}
                isAdmin={true}
            />

            {/* Books Listing Section */}
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
                <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                            <BookOpen className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <h3 className="text-base font-extrabold text-slate-800 tracking-tight">Seller Book Listings</h3>
                            <p className="text-xs text-slate-400 mt-0.5">Catalog of books uploaded by this seller.</p>
                        </div>
                    </div>
                </div>

                <div className="p-6">
                    {books.data.length > 0 ? (
                        <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left text-xs">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50/50 text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                                            <th className="px-4 py-3">Book Details</th>
                                            <th className="px-4 py-3">Category</th>
                                            <th className="px-4 py-3">Price</th>
                                            <th className="px-4 py-3">Stock</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-150 text-slate-650">
                                        {books.data.map((book) => {
                                            const coverUrl = getCoverImage(book);
                                            return (
                                                <tr key={book.id} className="hover:bg-slate-50/30 transition-colors">
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-12 w-9 rounded-md overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0">
                                                                {coverUrl ? (
                                                                    <img
                                                                        src={coverUrl}
                                                                        alt={book.title}
                                                                        className="h-full w-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <ImageIcon className="h-4 w-4 text-slate-350" />
                                                                )}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="font-bold text-slate-800 truncate max-w-[200px] first-letter:uppercase">
                                                                    {book.title}
                                                                </p>
                                                                <p className="text-[10px] text-slate-400 capitalize mt-0.5">
                                                                    by {book.author?.name || book.author}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-600">
                                                            {book.category?.name || '—'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 font-extrabold text-slate-800">
                                                        {formatCurrency(book.selling_price)}
                                                    </td>
                                                    <td className="px-4 py-3 font-bold text-slate-700">
                                                        {book.stock}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {getStatusBadge(book.status)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <Link
                                                            href={route('admin.books.show', book.id)}
                                                            className="inline-flex h-7 px-2.5 items-center justify-center rounded-md border border-slate-200 bg-white text-[10px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                                                        >
                                                            View
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {books.last_page > 1 && (
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3 border-t border-slate-200 bg-slate-50/30">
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
                        <div className="text-center py-8 bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
                            <p className="text-xs font-bold text-slate-500">No books listed by this seller yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

SellerShow.layout = AdminLayout;

export default SellerShow;

