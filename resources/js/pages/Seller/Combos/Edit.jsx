import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import PageHeader from '@/components/PageHeader';
import { Package, ArrowLeft, Search, Check, AlertCircle } from 'lucide-react';

export default function Edit({ combo, books = [] }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedBooks, setSelectedBooks] = useState(() => {
        // Pre-fill selected books from combo books
        return books.filter(b => combo.books.some(cb => cb.id === b.id));
    });

    const { data, setData, put, processing, errors } = useForm({
        title: combo.title || '',
        description: combo.description || '',
        price: combo.price || '',
        book_ids: combo.books.map(b => b.id) || [],
        status: combo.status || 'active',
    });

    const handleBookToggle = (book) => {
        setSelectedBooks(prev => {
            const isAlreadySelected = prev.find(b => b.id === book.id);
            if (isAlreadySelected) {
                const next = prev.filter(b => b.id !== book.id);
                setData('book_ids', next.map(b => b.id));
                return next;
            } else {
                if (prev.length >= 3) {
                    alert('You can select a maximum of 3 books for a combo.');
                    return prev;
                }
                const next = [...prev, book];
                setData('book_ids', next.map(b => b.id));
                return next;
            }
        });
    };

    const getSelectedBooksSellingPriceSum = () => {
        return selectedBooks.reduce((sum, b) => sum + parseFloat(b.selling_price), 0);
    };

    const getSelectedBooksMrpSum = () => {
        return selectedBooks.reduce((sum, b) => sum + parseFloat(b.mrp ?? b.selling_price), 0);
    };

    const getBookCover = (book) => {
        const cover = book.images?.find(img => img.is_cover);
        if (cover) return cover.image_path.startsWith('http') ? cover.image_path : `/storage/${cover.image_path}`;
        const first = book.images?.[0];
        if (first) return first.image_path.startsWith('http') ? first.image_path : `/storage/${first.image_path}`;
        return null;
    };

    const filteredBooks = books.filter(book => 
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('seller.combos.update', combo.id));
    };

    const sellingPriceSum = getSelectedBooksSellingPriceSum();
    const mrpSum = getSelectedBooksMrpSum();
    const comboPrice = parseFloat(data.price) || 0;
    const discountPercent = mrpSum > comboPrice
        ? Math.round(((mrpSum - comboPrice) / mrpSum) * 100)
        : 0;

    return (
        <div className="max-w-4xl mx-auto space-y-4 animate-fade-in pb-10">
            <Head title="Edit Book Combo - KitabiAdda" />

            <PageHeader
                title="Edit Book Combo"
                subtitle="Modify your book bundle details, package price, or constituent books."
                icon={Package}
                iconBg="bg-primary/10"
                iconColor="text-primary"
                actions={
                    <Link
                        href={route('seller.combos.index')}
                        className="inline-flex h-9 px-3 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-650 hover:bg-slate-50 transition-all duration-200"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Back to Combos</span>
                    </Link>
                }
            />

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Side: Form Details & Selection */}
                <div className="lg:col-span-8 space-y-6">
                    {/* Basic Details */}
                    <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Combo Details</h3>
                            
                            {/* Status */}
                            <div className="flex items-center gap-2">
                                <label className="text-xs font-bold text-slate-600">Status:</label>
                                <select
                                    value={data.status}
                                    onChange={e => setData('status', e.target.value)}
                                    className="rounded-lg border border-slate-200 bg-white py-1 px-3 text-xs font-bold text-slate-700 focus:border-primary focus:outline-none"
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        </div>
                        
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600">Combo Title <span className="text-rose-500">*</span></label>
                            <input
                                type="text"
                                placeholder="e.g. Stephen King Horror Trilogy"
                                value={data.title}
                                onChange={e => setData('title', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-primary focus:outline-none"
                            />
                            {errors.title && <p className="text-[10px] font-bold text-rose-500">{errors.title}</p>}
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600">Description / Package Note</label>
                            <textarea
                                rows={3}
                                placeholder="Briefly describe what this bundle includes or any discount highlights..."
                                value={data.description}
                                onChange={e => setData('description', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-primary focus:outline-none"
                            />
                            {errors.description && <p className="text-[10px] font-bold text-rose-500">{errors.description}</p>}
                        </div>
                    </div>

                    {/* Book Selector */}
                    <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div>
                                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Select Books <span className="text-rose-500">*</span></h3>
                                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Select exactly 2 or 3 books ({selectedBooks.length}/3 selected)</p>
                            </div>

                            {/* Search */}
                            <div className="relative w-full sm:w-64">
                                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search active books..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 py-2 pl-8 pr-3 text-xs focus:border-primary focus:outline-none"
                                />
                            </div>
                        </div>

                        {errors.book_ids && <p className="text-[10px] font-bold text-rose-500">{errors.book_ids}</p>}

                        {/* List */}
                        <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 pr-1">
                            {filteredBooks.length > 0 ? (
                                filteredBooks.map(book => {
                                    const isSelected = selectedBooks.some(b => b.id === book.id);
                                    const coverUrl = getBookCover(book);

                                    return (
                                        <div
                                            key={book.id}
                                            onClick={() => handleBookToggle(book)}
                                            className={`flex items-center gap-3 py-3 px-2 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-slate-50 border border-primary/20' : 'hover:bg-slate-50/50'}`}
                                        >
                                            <div className="h-12 w-9 rounded border border-slate-200 overflow-hidden shrink-0 bg-slate-50 flex items-center justify-center">
                                                {coverUrl ? (
                                                    <img src={coverUrl} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    <ImageIcon className="h-4 w-4 text-slate-350" />
                                                )}
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold text-slate-800 truncate first-letter:uppercase">{book.title}</p>
                                                <p className="text-[10px] text-slate-400 truncate capitalize mt-0.5">by {book.author}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[10px] font-bold text-slate-700">₹{book.selling_price}</span>
                                                    {book.mrp > book.selling_price && (
                                                        <span className="text-[9px] text-slate-400 line-through">₹{book.mrp}</span>
                                                    )}
                                                    <span className="text-[9px] text-slate-400 font-semibold">• Stock: {book.stock}</span>
                                                </div>
                                            </div>

                                            <div className={`h-5 w-5 rounded-md border flex items-center justify-center transition-colors ${isSelected ? 'bg-primary border-primary text-white' : 'border-slate-300 bg-white'}`}>
                                                {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="text-center py-6 text-xs text-slate-400">No active books found matching search.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Side: Summary & Pricing */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4 sticky top-20">
                        <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Bundle Summary</h3>

                        {/* Selected Books Listing */}
                        <div className="space-y-2">
                            {selectedBooks.length > 0 ? (
                                selectedBooks.map(book => (
                                    <div key={book.id} className="flex justify-between items-center text-xs py-1 border-b border-slate-100/50">
                                        <span className="font-semibold text-slate-700 truncate max-w-[150px]">{book.title}</span>
                                        <span className="font-bold text-slate-800 shrink-0">₹{book.selling_price}</span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-slate-400 py-2 text-center">No books selected yet.</p>
                            )}
                        </div>

                        {selectedBooks.length > 0 && (
                            <div className="pt-2 border-t border-slate-200 space-y-1.5 text-xs text-slate-500">
                                <div className="flex justify-between">
                                    <span>Regular Prices Sum:</span>
                                    <span className="font-bold text-slate-700">₹{sellingPriceSum}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>MRPs Sum:</span>
                                    <span className="font-bold text-slate-700">₹{mrpSum}</span>
                                </div>
                            </div>
                        )}

                        <div className="h-px bg-slate-200 my-2" />

                        {/* Combo Pricing */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600">Combo Selling Price (₹) <span className="text-rose-500">*</span></label>
                            <input
                                type="number"
                                placeholder="Bundle price for customer"
                                value={data.price}
                                onChange={e => setData('price', e.target.value)}
                                className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs focus:border-primary focus:outline-none font-bold"
                            />
                            {errors.price && <p className="text-[10px] font-bold text-rose-500">{errors.price}</p>}
                        </div>

                        {/* Validation & Feedback Warnings */}
                        {selectedBooks.length > 0 && comboPrice > 0 && (
                            <div className="space-y-2 pt-2 text-[10px] font-semibold">
                                {comboPrice > sellingPriceSum ? (
                                    <div className="flex items-start gap-1.5 text-rose-600 bg-rose-50 p-2 rounded-lg border border-rose-200/50">
                                        <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                        <p>Combo price cannot be higher than individual selling price sum (₹{sellingPriceSum}).</p>
                                    </div>
                                ) : (
                                    <div className="bg-emerald-50 text-emerald-800 p-2 rounded-lg border border-emerald-250/50">
                                        <p>Customer discount: <strong className="font-extrabold text-xs">Save {discountPercent}%</strong> off the sum of MRPs (₹{mrpSum})!</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={processing || selectedBooks.length < 2 || selectedBooks.length > 3 || comboPrice <= 0 || comboPrice > sellingPriceSum}
                            className="w-full py-2.5 rounded-lg bg-primary text-white text-xs font-bold shadow-md shadow-primary/20 hover:shadow-primary/30 transition hover:bg-opacity-95 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none cursor-pointer disabled:cursor-not-allowed"
                        >
                            {processing ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}

Edit.layout = (page) => <SellerLayout children={page} noCard={true} />;
