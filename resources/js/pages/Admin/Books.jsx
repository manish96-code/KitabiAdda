import React, { useState } from 'react';
import { router, Link } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import { 
    Book,
    Search,
    Filter,
    ChevronDown,
    ChevronUp,
    Store,
    BookOpen,
    IndianRupee,
    Tag,
    Archive,
    Eye
} from 'lucide-react';
import toast from 'react-hot-toast';

const Books = ({ books, filters }) => {
    const [searchQuery, setSearchQuery] = useState(filters?.search || '');

    // --- Search Submit ---
    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('admin.books'), { search: searchQuery }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* ─── TITLE SECTION ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                        Books Catalog
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Manage all books uploaded by sellers across the platform.
                    </p>
                </div>
            </div>

            {/* ─── FILTER CONTROL BAR ─── */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <BookOpen className="h-4 w-4" />
                    <span>Total Books: {books.total}</span>
                </div>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="relative max-w-sm w-full flex items-center gap-2">
                    <div className="relative flex-1">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                            <Search className="h-4 w-4" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by title, author, ISBN or seller..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-700 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-sm"
                        />
                    </div>
                    <button type="submit" className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition-colors shadow-sm">
                        Search
                    </button>
                </form>
            </div>

            {/* ─── TABLE VIEW ─── */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-6 py-4">Book Info</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Seller Info</th>
                                <th className="px-6 py-4">Pricing & Stock</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                            {books.data.length > 0 ? (
                                books.data.map((book) => {
                                    return (
                                        <React.Fragment key={book.id}>
                                            <tr className={`hover:bg-slate-50/40 transition-colors`}>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-start gap-3">
                                                        <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-500 shrink-0">
                                                            <Book className="h-5 w-5" />
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-slate-800 text-sm leading-tight line-clamp-2">
                                                                {book.title}
                                                            </p>
                                                            <p className="text-[11px] text-slate-500 mt-1 font-medium">
                                                                By {book.author || 'Unknown'}
                                                            </p>
                                                            {book.isbn_13 && (
                                                                <span className="text-[9px] text-slate-400 font-mono mt-0.5 block">
                                                                    ISBN: {book.isbn_13}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600 border border-slate-200">
                                                        <Tag className="h-3 w-3 text-slate-400" />
                                                        {book.category?.name || 'Uncategorized'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                                                            <Store className="h-3.5 w-3.5 text-slate-400" />
                                                            {book.seller?.name || 'Unknown Seller'}
                                                        </span>
                                                        <span className="text-[10px] text-slate-500 mt-0.5 ml-5">
                                                            {book.seller?.email}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col space-y-1">
                                                        <div className="flex items-center gap-1 font-bold text-emerald-600 text-[13px]">
                                                            <IndianRupee className="h-3.5 w-3.5" />
                                                            {book.selling_price}
                                                        </div>
                                                        <div className="text-[10px] text-slate-400 line-through decoration-slate-300">
                                                            MRP: ₹{book.mrp}
                                                        </div>
                                                        <div className={`text-[10px] font-semibold mt-1 flex items-center gap-1 ${book.stock > 0 ? 'text-indigo-600' : 'text-rose-500'}`}>
                                                            <Archive className="h-3 w-3" />
                                                            {book.stock > 0 ? `${book.stock} in stock` : 'Out of stock'}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link
                                                        href={route('admin.books.show', book.id)}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm"
                                                        title="View full details"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </td>
                                            </tr>
                                        </React.Fragment>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <BookOpen className="h-8 w-8 text-slate-300" />
                                            <p>No books found matching your search.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ─── PAGINATION ─── */}
            {books.links && books.links.length > 3 && (
                <div className="mt-4 flex justify-center">
                    <div className="inline-flex rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
                        {books.links.map((link, i) => {
                            const isCurrent = link.active;
                            const isPrevious = link.label.includes('Previous');
                            const isNext = link.label.includes('Next');
                            
                            let label = link.label;
                            if (isPrevious) label = '«';
                            if (isNext) label = '»';

                            return link.url ? (
                                <button
                                    key={i}
                                    onClick={() => router.get(link.url, {}, { preserveScroll: true, preserveState: true })}
                                    className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                                        isCurrent 
                                            ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' 
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                                    } ${i !== 0 ? 'border-l border-slate-200' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: label }}
                                />
                            ) : (
                                <span
                                    key={i}
                                    className={`px-3 py-1.5 text-xs font-medium text-slate-400 ${i !== 0 ? 'border-l border-slate-200' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: label }}
                                />
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

Books.layout = AdminLayout;

export default Books;
