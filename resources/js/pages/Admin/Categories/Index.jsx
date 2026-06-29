import React, { useState, useEffect } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import Searchbar from '@/components/Searchbar';
import PageHeader from '@/components/PageHeader';
import EditButton from '@/components/EditButton';
import DeleteButton from '@/components/DeleteButton';
import ConfirmModal from '@/components/ConfirmModal';
import {
    Layers,
    Plus,
    BookOpen,
    Hash,
    X,
    Loader2,
    Save,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Pagination from '@/components/Pagination';

export default function Index({ 
    categories = { data: [], links: [], current_page: 1, last_page: 1, total: 0 }, 
    parentCategories = [],
    filters = {} 
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        parent_id: '',
    });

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

    const openCreateModal = () => {
        setEditItem(null);
        reset();
        clearErrors();
        setIsFormOpen(true);
    };

    const openEditModal = (category) => {
        setEditItem(category);
        setData({
            name: category.name,
            parent_id: category.parent_id || '',
        });
        clearErrors();
        setIsFormOpen(true);
    };

    const closeFormModal = () => {
        setIsFormOpen(false);
        reset();
        clearErrors();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editItem) {
            put(route('admin.categories.update', editItem.id), {
                onSuccess: () => {
                    closeFormModal();
                },
                onError: () => toast.error('Failed to update category.'),
            });
        } else {
            post(route('admin.categories.store'), {
                onSuccess: () => {
                    closeFormModal();
                },
                onError: () => toast.error('Failed to create category.'),
            });
        }
    };

    const handleDeleteClick = (category) => {
        setDeleteItem(category);
        setIsDeleteOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!deleteItem) return;
        router.delete(route('admin.categories.delete', deleteItem.id), {
            preserveScroll: true,
            onSuccess: () => {
                setIsDeleteOpen(false);
                setDeleteItem(null);
            },
            onError: () => toast.error('Failed to delete category.'),
        });
    };

    // Prevent self-selection as parent category
    const availableParents = parentCategories.filter(cat => !editItem || cat.id !== editItem.id);

    // Calculate cascade delete metrics (subcategories and books under them)
    const directBooks = deleteItem?.books_count || 0;
    const subcategoriesCount = deleteItem?.subcategories ? deleteItem.subcategories.length : 0;
    const subBooksCount = deleteItem?.subcategories ? deleteItem.subcategories.reduce((sum, sub) => sum + (sub.books_count || 0), 0) : 0;
    const totalBooksCount = directBooks + subBooksCount;

    let deleteWarningMessage = `Are you sure you want to delete the category "${deleteItem?.name}"?`;
    if (subcategoriesCount > 0 && totalBooksCount > 0) {
        deleteWarningMessage = `Warning: The category "${deleteItem?.name}" has ${subcategoriesCount} subcategory/subcategories and a total of ${totalBooksCount} book(s) linked to it (including subcategories). Deleting it will permanently delete all these subcategories and books.`;
    } else if (subcategoriesCount > 0) {
        deleteWarningMessage = `Warning: The category "${deleteItem?.name}" has ${subcategoriesCount} subcategory/subcategories linked to it. Deleting it will permanently delete all these subcategories.`;
    } else if (totalBooksCount > 0) {
        deleteWarningMessage = `Warning: The category "${deleteItem?.name}" has ${totalBooksCount} book(s) linked to it. Deleting it will permanently delete all these books.`;
    }

    return (
        <div className="space-y-4 animate-fade-in">
            <Head title="Categories - Admin" />

            {/* ─── HEADER ROW ─── */}
            <PageHeader
                title="Categories"
                subtitle={`Manage book categories — ${categories.total} total categor${categories.total !== 1 ? 'ies' : 'y'}`}
                icon={Layers}
                border={true}
                actions={
                    <button
                        onClick={openCreateModal}
                        className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 transition-all duration-200 hover:bg-primary/95 cursor-pointer"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Add Category</span>
                    </button>
                }
            />

            {/* ─── SEARCH ─── */}
            <Searchbar
                placeholder="Search categories by name..."
                value={search}
                onChange={setSearch}
                onClear={() => setSearch('')}
                size="md"
                className="max-w-md w-full"
            />

            {/* ─── TABLE ─── */}
            {categories.data.length > 0 ? (
                <>
                    <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-white">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/40">
                                        <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                            <div className="flex items-center gap-1.5">
                                                <Hash className="h-3 w-3" />
                                                ID
                                            </div>
                                        </th>
                                        <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                            Category Name
                                        </th>
                                        <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                            Slug
                                        </th>
                                        <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                            Type
                                        </th>
                                        <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider">
                                            <div className="flex items-center gap-1.5">
                                                <BookOpen className="h-3 w-3" />
                                                Books
                                            </div>
                                        </th>
                                        <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 capitalize tracking-wider text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {categories.data.map((category) => (
                                        <tr key={category.id} className="hover:bg-slate-50/40 transition-colors duration-150">
                                            <td className="px-4 py-2.5">
                                                <span className="text-xs font-bold text-slate-400">#{category.id}</span>
                                            </td>
                                            <td className="px-4 py-2.5">
                                                <span className="text-xs font-bold text-slate-800">{category.name}</span>
                                            </td>
                                            <td className="px-4 py-2.5">
                                                <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-500 font-mono">
                                                    {category.slug}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2.5">
                                                {category.parent ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 text-[10px] font-medium text-slate-600 border border-slate-200/50">
                                                        Subcategory of <strong className="text-slate-800 font-bold ml-1">{category.parent.name}</strong>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 text-[10px] font-bold text-indigo-600 border border-indigo-100">
                                                        Parent Category
                                                     </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-2.5">
                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                    category.books_count > 0
                                                        ? 'bg-primary/10 text-primary border border-primary/20'
                                                        : 'bg-slate-100 text-slate-400 border border-slate-200/50'
                                                }`}>
                                                    <BookOpen className="h-3 w-3" />
                                                    {category.books_count}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2.5 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <EditButton 
                                                         onClick={() => openEditModal(category)}
                                                         className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-primary transition-colors cursor-pointer"
                                                         title="Edit Category" 
                                                     />
                                                     <DeleteButton onClick={() => handleDeleteClick(category)} title="Delete Category" />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <Pagination meta={categories} label="categories" />
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                    <div className="h-16 w-16 rounded-lg bg-slate-100 flex items-center justify-center">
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
                        <button
                            onClick={openCreateModal}
                            className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 transition-all duration-200 hover:bg-primary/95 cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Create First Category</span>
                        </button>
                    )}
                </div>
            )}

            {/* ─── ADD/EDIT CATEGORY MODAL ─── */}
            {isFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300">
                    <div className="relative bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/40 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className={`h-8 w-8 rounded-lg flex items-center justify-center border ${
                                    editItem 
                                        ? 'bg-amber-50 border-amber-100 text-amber-600' 
                                        : 'bg-primary/10 border-primary/20 text-primary'
                                }`}>
                                    <Layers className="h-4.5 w-4.5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-extrabold text-slate-800">
                                        {editItem ? 'Edit Category' : 'Add New Category'}
                                    </h3>
                                    <p className="text-[10px] text-slate-400">
                                        {editItem ? 'Update details for this category' : 'Organize your catalog by adding a genre'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={closeFormModal}
                                className="h-7 w-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 transition shadow-2xs hover:shadow-xs cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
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
                                    className={`w-full rounded-lg border ${
                                        errors.name 
                                            ? 'border-rose-300 focus:border-rose-450 focus:ring-rose-100' 
                                            : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                    } bg-white py-2 px-3 text-xs text-slate-700 placeholder-slate-400 transition focus:ring-2 focus:outline-none focus:ring-primary/15`}
                                    autoFocus
                                />
                                {errors.name && (
                                    <p className="mt-1 text-[10px] font-semibold text-rose-500">{errors.name}</p>
                                )}
                                {editItem && (
                                    <p className="mt-1 text-[9px] text-slate-450">
                                        Current slug: <span className="font-mono font-semibold text-slate-500">{editItem.slug}</span>
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="parent_id" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Parent Category (Optional)
                                </label>
                                <select
                                    id="parent_id"
                                    value={data.parent_id}
                                    onChange={(e) => setData('parent_id', e.target.value)}
                                    className={`w-full rounded-lg border ${
                                        errors.parent_id 
                                            ? 'border-rose-300 focus:border-rose-450 focus:ring-rose-100' 
                                            : 'border-slate-200 focus:border-primary focus:ring-primary/10'
                                    } bg-white py-2 px-3 text-xs text-slate-700 transition focus:ring-2 focus:outline-none focus:ring-primary/15`}
                                >
                                    <option value="">None</option>
                                    {availableParents.map((cat) => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                                {errors.parent_id && (
                                    <p className="mt-1 text-[10px] font-semibold text-rose-500">{errors.parent_id}</p>
                                )}
                                <p className="mt-1 text-[9px] text-slate-400">
                                    Select a parent category if this is a subcategory.
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 mt-4">
                                <button
                                    type="button"
                                    onClick={closeFormModal}
                                    className="inline-flex h-8 px-3.5 items-center justify-center rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex h-8 px-4 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white shadow-md shadow-primary/15 hover:shadow-primary/30 hover:bg-primary/95 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {processing ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                        <Save className="h-3.5 w-3.5" />
                                    )}
                                    <span>{processing ? 'Saving...' : (editItem ? 'Save Changes' : 'Create')}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* ─── CONFIRM DELETE MODAL ─── */}
            <ConfirmModal
                isOpen={isDeleteOpen}
                onClose={() => setIsDeleteOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Delete Category"
                message={deleteWarningMessage}
                confirmText="Delete"
                cancelText="Cancel"
            />
        </div>
    );
}

Index.layout = (page) => <AdminLayout children={page} noCard={true} />;


