import React, { useState, useEffect } from 'react';
import { Head, Link, router, InfiniteScroll } from '@inertiajs/react';
import { Search, X, SlidersHorizontal, BookOpen, ChevronRight, ArrowUp } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import BookCard from '@/components/BookCard';
import Pagination from '@/components/Pagination';
import useInertiaLoading from '@/hooks/useInertiaLoading';

const BookCardSkeleton = () => (
    <div className="flex flex-col bg-white rounded-lg border border-slate-200/80 overflow-hidden w-full h-full animate-pulse shadow-2xs">
        <div className="relative aspect-[3/4] bg-slate-100" />
        <div className="p-4 flex flex-col flex-grow space-y-3 min-w-0">
            <div className="h-2 w-1/3 bg-slate-200 rounded" />
            <div className="h-4 w-3/4 bg-slate-200 rounded" />
            <div className="h-3 w-1/2 bg-slate-200 rounded" />
            <div className="mt-auto h-4 w-1/4 bg-slate-200 rounded" />
        </div>
    </div>
);

const Books = ({ books = { data: [], links: [], current_page: 1, last_page: 1, total: 0 }, categories = [], filters = {}, totalActiveBooks = 0 }) => {
    const loading = useInertiaLoading();
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(filters.category || '');
    const [sortBy, setSortBy] = useState(filters.sort || 'latest');
    const [conditions, setConditions] = useState(
        Array.isArray(filters.condition) ? filters.condition : (filters.condition ? [filters.condition] : [])
    );
    const [priceMin, setPriceMin] = useState(parseInt(filters.price_min) || 0);
    const [priceMax, setPriceMax] = useState(parseInt(filters.price_max) || 5000);

    const [showScrollTop, setShowScrollTop] = useState(false);

    // Scroll to top visibility check
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 400) {
                setShowScrollTop(true);
            } else {
                setShowScrollTop(false);
            }
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Handle filter updates
    const applyFilters = (newSearch, newCategory, newSort, newConditions, newMin, newMax) => {
        router.get(route('books.index'), {
            search: newSearch || undefined,
            category: newCategory || undefined,
            sort: newSort !== 'latest' ? newSort : undefined,
            condition: newConditions.length > 0 ? newConditions : undefined,
            price_min: newMin > 0 ? newMin : undefined,
            price_max: newMax < 5000 ? newMax : undefined,
        }, {
            preserveState: true,
            preserveScroll: true,
            replace: true
        });
    };

    // Debounce search filter updates
    useEffect(() => {
        const timeout = setTimeout(() => {
            if (searchQuery !== (filters.search || '')) {
                applyFilters(searchQuery, selectedCategory, sortBy, conditions, priceMin, priceMax);
            }
        }, 500);
        return () => clearTimeout(timeout);
    }, [searchQuery]);

    // Handle direct dropdown or category updates
    const handleCategoryClick = (categorySlug) => {
        const target = selectedCategory === categorySlug ? '' : categorySlug;
        setSelectedCategory(target);
        applyFilters(searchQuery, target, sortBy, conditions, priceMin, priceMax);
    };

    const handleSortChange = (e) => {
        const value = e.target.value;
        setSortBy(value);
        applyFilters(searchQuery, selectedCategory, value, conditions, priceMin, priceMax);
    };

    const handleConditionChange = (cond) => {
        const updated = conditions.includes(cond)
            ? conditions.filter(c => c !== cond)
            : [...conditions, cond];
        setConditions(updated);
        applyFilters(searchQuery, selectedCategory, sortBy, updated, priceMin, priceMax);
    };

    const handlePriceChange = (e) => {
        const value = parseInt(e.target.value);
        setPriceMax(value);
    };

    const handlePriceMouseUp = () => {
        applyFilters(searchQuery, selectedCategory, sortBy, conditions, priceMin, priceMax);
    };

    const clearAllFilters = () => {
        setSearchQuery('');
        setSelectedCategory('');
        setSortBy('latest');
        setConditions([]);
        setPriceMin(0);
        setPriceMax(5000);
        router.get(route('books.index'), {}, {
            preserveState: true,
            preserveScroll: true
        });
    };

    const activeCategoryObject = categories.find(c => c.slug === selectedCategory || String(c.id) === String(selectedCategory));

    return (
        <div className="min-h-screen bg-slate-50/30 pb-16 relative">
            <Head title="Explore Our Collection | KitabiAdda" />

            {/* ─── Dark Minimalist Banner Section ─── */}
            <div className="bg-[#0f172a] text-white py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="max-w-3xl">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-2">
                            KitabiAdda Catalog / All Books
                        </p>
                        <h1 className="text-4xl font-bold tracking-tight mb-3">Explore Our Collection</h1>
                        <p className="text-sm text-slate-350 leading-relaxed font-light">
                            Discover bestsellers, educational materials, rare academic textbooks, and literature from independent sellers across India.
                        </p>
                    </div>
                </div>
            </div>

            {/* ─── Breadcrumbs & Active Badges Row ─── */}
            <div className="bg-white border-b border-slate-200 py-3.5 sticky top-16 z-30 shadow-2xs">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Left: Filters & Clear All */}
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                            <SlidersHorizontal className="h-4 w-4 text-primary" />
                            <span>Filters & Sort</span>
                        </div>
                        {(searchQuery || selectedCategory || sortBy !== 'latest' || conditions.length > 0 || priceMax < 5000) && (
                            <button
                                onClick={clearAllFilters}
                                className="text-xs font-bold text-primary hover:text-primary-600 transition-colors"
                            >
                                Clear All
                            </button>
                        )}
                        <span className="h-4 w-px bg-slate-200 hidden md:inline-block" />
                        <span className="text-xs font-semibold text-slate-500 hidden md:inline-block">
                            Found <strong className="text-slate-800 font-bold">{books.total.toLocaleString()}</strong> books
                        </span>
                    </div>

                    {/* Right: Active Badges */}
                    <div className="flex flex-wrap items-center gap-1.5">
                        {filters.search && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 border border-slate-200/50">
                                Search: "{filters.search}"
                                <button onClick={() => setSearchQuery('')} className="hover:text-rose-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {activeCategoryObject && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-primary/5 px-2.5 py-1 text-[10px] font-bold text-primary border border-primary/10">
                                Category: {activeCategoryObject.name}
                                <button onClick={() => handleCategoryClick('')} className="hover:text-rose-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {filters.sort && filters.sort !== 'latest' && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700 border border-amber-200/40">
                                Sort: {filters.sort === 'price_low' ? 'Price: Low to High' : filters.sort === 'price_high' ? 'Price: High to Low' : 'Popularity'}
                                <button onClick={() => { setSortBy('latest'); applyFilters(searchQuery, selectedCategory, 'latest', conditions, priceMin, priceMax); }} className="hover:text-rose-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {conditions.map((cond) => (
                            <span key={cond} className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 border border-slate-200/50 capitalize">
                                {cond === 'new' ? 'New Condition' : 'Rare & Old'}
                                <button onClick={() => handleConditionChange(cond)} className="hover:text-rose-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        ))}
                        {priceMax < 5000 && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 border border-slate-200/50">
                                Price: Upto ₹{priceMax.toLocaleString()}
                                <button onClick={() => { setPriceMax(5000); applyFilters(searchQuery, selectedCategory, sortBy, conditions, priceMin, 5000); }} className="hover:text-rose-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* ─── Main Content Grid ─── */}
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
                    
                    {/* ─── Sidebar Filter Panel ─── */}
                    <div className="space-y-6 lg:col-span-1 lg:sticky lg:top-28 lg:self-start lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto pr-2 scrollbar-thin">
                        <div className="space-y-6">
                            
                            {/* Search Filter */}
                            <div className="space-y-2.5">
                                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Search</h4>
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Title, Author, ISBN..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full rounded-lg border border-slate-250 bg-white py-2 pl-9 pr-4 text-xs font-semibold text-slate-700 outline-hidden transition-all placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/10"
                                    />
                                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                </div>
                            </div>

                            {/* Sort Filter */}
                            <div className="space-y-2.5">
                                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sort By</h4>
                                <select
                                    value={sortBy}
                                    onChange={handleSortChange}
                                    className="w-full rounded-lg border border-slate-250 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-hidden transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                                >
                                    <option value="latest">Newest Arrivals</option>
                                    <option value="price_low">Price: Low to High</option>
                                    <option value="price_high">Price: High to Low</option>
                                    <option value="popular">Popularity (Most Sold)</option>
                                </select>
                            </div>

                            {/* Categories Filter */}
                            <div className="space-y-2.5">
                                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Categories</h4>
                                <div className="flex flex-col gap-1 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
                                    <button
                                        onClick={() => handleCategoryClick('')}
                                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition-all ${
                                            !selectedCategory 
                                                ? 'bg-primary text-white font-bold shadow-sm' 
                                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                                        }`}
                                    >
                                        <span>All Categories</span>
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${!selectedCategory ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                            {totalActiveBooks.toLocaleString()}
                                        </span>
                                    </button>
                                    {categories.map((cat) => {
                                        const isActive = selectedCategory === cat.slug || String(selectedCategory) === String(cat.id);
                                        return (
                                            <button
                                                key={cat.id}
                                                onClick={() => handleCategoryClick(cat.slug)}
                                                className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition-all ${
                                                    isActive 
                                                        ? 'bg-primary text-white font-bold shadow-sm' 
                                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                                                }`}
                                            >
                                                <span>{cat.name}</span>
                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                                    {cat.books_count.toLocaleString()}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Condition Checkboxes */}
                            <div className="space-y-2.5">
                                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Condition</h4>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer hover:text-slate-900">
                                        <input
                                            type="checkbox"
                                            checked={conditions.includes('new')}
                                            onChange={() => handleConditionChange('new')}
                                            className="h-4 w-4 rounded border-slate-350 text-primary focus:ring-primary/20 accent-primary"
                                        />
                                        <span>New Books</span>
                                    </label>
                                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer hover:text-slate-900">
                                        <input
                                            type="checkbox"
                                            checked={conditions.includes('old')}
                                            onChange={() => handleConditionChange('old')}
                                            className="h-4 w-4 rounded border-slate-350 text-primary focus:ring-primary/20 accent-primary"
                                        />
                                        <span>Rare & Old</span>
                                    </label>
                                </div>
                            </div>

                            {/* Price Range Slider */}
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Price Range (₹)</h4>
                                </div>
                                <div className="space-y-2">
                                    <input
                                        type="range"
                                        min="0"
                                        max="5000"
                                        step="50"
                                        value={priceMax}
                                        onChange={handlePriceChange}
                                        onMouseUp={handlePriceMouseUp}
                                        onTouchEnd={handlePriceMouseUp}
                                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                    />
                                    <div className="flex justify-between text-[11px] font-bold text-slate-400">
                                        <span>₹0</span>
                                        <span className="text-primary bg-primary/5 px-2 py-0.5 rounded border border-primary/10">
                                            ₹0 - ₹{priceMax === 5000 ? '5,000+' : priceMax.toLocaleString()}
                                        </span>
                                        <span>₹5,000+</span>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* ─── Books Catalog Grid ─── */}
                    <div className="space-y-6 lg:col-span-3">
                        {loading && books.data.length === 0 ? (
                            /* Skeleton: only when truly no data yet */
                            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
                                {Array.from({ length: 8 }).map((_, index) => (
                                    <BookCardSkeleton key={index} />
                                ))}
                            </div>
                        ) : books.data.length > 0 ? (
                            <div className="space-y-8">
                                    <InfiniteScroll data="books">
                                        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
                                            {books.data.map((book) => (
                                                <div key={book.id} className="h-full">
                                                    <BookCard book={book} align="left" />
                                                </div>
                                            ))}
                                        </div>
                                    </InfiniteScroll>

                                {/* Bottom loading skeletons when scrolling and fetching more */}
                                {loading && books.current_page < books.last_page && (
                                    <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 mt-6">
                                        {Array.from({ length: 4 }).map((_, index) => (
                                            <BookCardSkeleton key={index} />
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            /* Empty State Layout */
                            <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-slate-200/80 rounded-xl p-8 shadow-2xs space-y-4">
                                <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                    <BookOpen className="h-8 w-8" />
                                </div>
                                <div className="space-y-1.5 max-w-sm">
                                    <h3 className="text-sm font-bold text-slate-700">No Books Found</h3>
                                    <p className="text-xs text-slate-400">
                                        We couldn't find any books matching your specific filters. Try adjusting your keywords or clearing the filters.
                                    </p>
                                </div>
                                <button
                                    onClick={clearAllFilters}
                                    className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-600 transition-colors"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ─── Floating Back to Top Button ─── */}
            {showScrollTop && (
                <button
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="fixed bottom-6 right-6 z-50 h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center shadow-lg hover:bg-primary-600 transition-all scale-100 hover:scale-105 duration-200 cursor-pointer"
                    aria-label="Back to Top"
                >
                    <ArrowUp className="h-5 w-5" />
                </button>
            )}
        </div>
    );
};

Books.layout = AppLayout;

export default Books;
