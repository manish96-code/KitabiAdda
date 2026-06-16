import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import PageHeader from '@/components/PageHeader';
import ViewButton from '@/components/ViewButton';
import EditButton from '@/components/EditButton';
import DeleteButton from '@/components/DeleteButton';
import ConfirmModal from '@/components/ConfirmModal';
import {
    Package,
    Plus,
    ChevronLeft,
    ChevronRight,
    Image as ImageIcon,
    BookOpen
} from 'lucide-react';

export default function Index({ combos = { data: [], links: [], current_page: 1, last_page: 1, total: 0 } }) {
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [comboToDelete, setComboToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeleteRequest = (combo) => {
        setComboToDelete(combo);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = () => {
        if (!comboToDelete) return;
        setIsDeleting(true);
        router.delete(route('seller.combos.destroy', comboToDelete.id), {
            onSuccess: () => {
                setDeleteModalOpen(false);
                setComboToDelete(null);
                setIsDeleting(false);
            },
            onError: () => {
                setIsDeleting(false);
            }
        });
    };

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
        };
        const labels = {
            active: 'Active',
            inactive: 'Inactive',
        };
        return (
            <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${styles[status] || styles.inactive}`}>
                {labels[status] || status}
            </span>
        );
    };

    const getComboStock = (combo) => {
        if (!combo.books || combo.books.length === 0) return 0;
        const stocks = combo.books.map(b => b.stock);
        return Math.min(...stocks);
    };

    const getComboOriginalMrp = (combo) => {
        if (!combo.books) return 0;
        return combo.books.reduce((sum, b) => sum + (b.mrp ?? b.selling_price), 0);
    };

    return (
        <div className="space-y-4 animate-fade-in">
            <Head title="Book Combos - KitabiAdda" />

            <PageHeader
                title="Book Combos & Bundles"
                subtitle={`Bundle 2-3 books together to sell at a discounted package price — ${combos.total} combo${combos.total !== 1 ? 's' : ''}`}
                icon={Package}
                iconBg="bg-primary/10"
                iconColor="text-primary"
                actions={
                    <Link
                        href={route('seller.combos.create')}
                        className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 transition-all duration-200 hover:bg-opacity-95"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Create New Combo</span>
                    </Link>
                }
            />

            {/* ─── COMBOS TABLE ─── */}
            {combos.data.length > 0 ? (
                <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                    <div className="overflow-x-auto md:overflow-visible">
                        <table className="w-full border-collapse text-left text-xs block md:table">
                            <thead className="hidden md:table-header-group">
                                <tr className="border-b border-slate-200 bg-slate-50/50 text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                                    <th className="px-4 py-2.5">Combo Bundle</th>
                                    <th className="px-4 py-2.5">Books Included</th>
                                    <th className="px-4 py-2.5">Combo Price</th>
                                    <th className="px-4 py-2.5">Regular Price (MRP Sum)</th>
                                    <th className="px-4 py-2.5">Seller Saving</th>
                                    <th className="px-4 py-2.5">Available Stock</th>
                                    <th className="px-4 py-2.5">Status</th>
                                    <th className="px-4 py-2.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-600 block md:table-row-group">
                                {combos.data.map((combo) => {
                                    const originalMrp = getComboOriginalMrp(combo);
                                    const comboPrice = parseFloat(combo.price);
                                    const discountPercent = originalMrp > comboPrice
                                        ? Math.round(((originalMrp - comboPrice) / originalMrp) * 100)
                                        : 0;
                                    const comboStock = getComboStock(combo);

                                    return (
                                        <tr key={combo.id} className="hover:bg-slate-50/50 transition-colors flex flex-col md:table-row p-4 md:p-0 border-b border-slate-100 md:border-b-0 space-y-3 md:space-y-0">
                                            {/* Combo Info */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-2.5">
                                                <div className="min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <p className="font-bold text-slate-800 leading-snug first-letter:uppercase text-sm">
                                                            {combo.title}
                                                        </p>
                                                        <div className="md:hidden shrink-0">
                                                            {getStatusBadge(combo.status)}
                                                        </div>
                                                    </div>
                                                    {combo.description && (
                                                        <p className="text-[10px] text-slate-400 line-clamp-2 mt-1">
                                                            {combo.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Books Included */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-2.5">
                                                <div className="space-y-1 mt-1 md:mt-0">
                                                    {combo.books?.map((book, idx) => (
                                                        <div key={book.id} className="flex items-center gap-1.5">
                                                            <BookOpen className="h-3 w-3 text-slate-400 shrink-0" />
                                                            <span className="text-[10px] font-semibold text-slate-700 truncate max-w-[200px]">
                                                                {book.title}
                                                            </span>
                                                            <span className="text-[9px] text-slate-400">
                                                                (₹{book.selling_price})
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </td>

                                            {/* Combo Price */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-2.5">
                                                <div className="flex items-baseline gap-1.5 md:block">
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider md:hidden">Combo Price: </span>
                                                    <span className="font-extrabold text-primary text-xs md:text-sm">
                                                        {formatCurrency(comboPrice)}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Regular Price (MRP Sum) */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-2.5">
                                                <div className="flex items-baseline gap-1.5 md:block">
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider md:hidden">Regular Price: </span>
                                                    <span className="text-xs text-slate-500 font-semibold line-through">
                                                        {formatCurrency(originalMrp)}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Seller Discount Percent */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-2.5">
                                                <div className="flex items-baseline gap-1.5 md:block">
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider md:hidden">Discount: </span>
                                                    <span className="inline-flex px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                                                        Save {discountPercent}%
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Combined Stock */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-2.5">
                                                <div className="flex items-baseline gap-1.5 md:block">
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider md:hidden">Stock: </span>
                                                    <span className={`text-xs font-bold ${comboStock === 0 ? 'text-rose-500' : comboStock <= 2 ? 'text-amber-500' : 'text-slate-700'}`}>
                                                        {comboStock} {comboStock === 0 ? '(Out of Stock)' : 'available'}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Status - Desktop Only */}
                                            <td className="hidden md:table-cell px-4 py-2.5">
                                                {getStatusBadge(combo.status)}
                                            </td>

                                            {/* Actions */}
                                            <td className="block md:table-cell px-0 py-0 md:px-4 md:py-2.5 text-right border-t border-slate-100 pt-2.5 md:border-t-0 md:pt-0">
                                                <div className="flex items-center justify-end gap-2">
                                                    <EditButton
                                                        href={route('seller.combos.edit', combo.id)}
                                                        className="inline-flex h-8 w-8 md:h-7 md:w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-primary transition-colors cursor-pointer"
                                                    />
                                                    <DeleteButton
                                                        onClick={() => handleDeleteRequest(combo)}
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
                    {combos.last_page > 1 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-100 bg-slate-50/30">
                            <p className="text-[10px] font-semibold text-slate-400">
                                Page {combos.current_page} of {combos.last_page} • {combos.total} total combos
                            </p>
                            <div className="flex items-center gap-1">
                                {combos.links.map((link, index) => {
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
                        <Package className="h-8 w-8" />
                    </div>
                    <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-slate-700">
                            No book combos listed yet
                        </h3>
                        <p className="text-xs text-slate-400 max-w-sm">
                            Boost your sales by bundling 2 or 3 of your bookstore listings together with a package discount!
                        </p>
                    </div>
                    <Link
                        href={route('seller.combos.create')}
                        className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 transition-all duration-200"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Create Your First Combo</span>
                    </Link>
                </div>
            )}

            <ConfirmModal
                isOpen={deleteModalOpen}
                onClose={() => !isDeleting && setDeleteModalOpen(false)}
                onConfirm={handleDeleteConfirm}
                title="Delete Combo Bundle"
                message={`Are you sure you want to delete "${comboToDelete?.title || 'this combo'}"? Individual books inside the combo will NOT be deleted.`}
                confirmText="Yes, Delete"
                cancelText="Keep Combo"
                isProcessing={isDeleting}
            />
        </div>
    );
}

Index.layout = (page) => <SellerLayout children={page} noCard={true} />;
