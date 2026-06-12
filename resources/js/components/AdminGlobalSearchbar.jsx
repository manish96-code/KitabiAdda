import React, { useState, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import axios from 'axios';
import { Search, Loader2, BookOpen, ShoppingBag, User, Bike, Layers, Ticket, HelpCircle, Command, X } from 'lucide-react';

export default function AdminGlobalSearchbar() {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState({
        books: [],
        orders: [],
        users: [],
        riders: [],
        categories: [],
        coupons: []
    });
    const [isSearching, setIsSearching] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [activeIdx, setActiveIdx] = useState(0);

    const searchbarRef = useRef(null);
    const inputRef = useRef(null);

    // Get flat list of results for keyboard navigation
    const getFlatResults = () => {
        const flat = [];
        if (!searchResults) return flat;
        const order = ['books', 'orders', 'users', 'riders', 'categories', 'coupons'];
        order.forEach(type => {
            if (searchResults[type] && searchResults[type].length > 0) {
                searchResults[type].forEach(item => {
                    flat.push({ ...item, type });
                });
            }
        });
        return flat;
    };

    const flatResults = getFlatResults();

    // Debounced query fetching
    useEffect(() => {
        if (!searchQuery || searchQuery.trim().length < 2) {
            setSearchResults({
                books: [],
                orders: [],
                users: [],
                riders: [],
                categories: [],
                coupons: []
            });
            setIsSearching(false);
            setActiveIdx(0);
            return;
        }

        setIsSearching(true);
        const delayDebounceFn = setTimeout(() => {
            axios.get(route('admin.global-search'), { params: { query: searchQuery } })
                .then(res => {
                    setSearchResults(res.data);
                    setActiveIdx(0);
                })
                .catch(err => {
                    console.error("Global search error:", err);
                })
                .finally(() => {
                    setIsSearching(false);
                });
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    // Handle shortcuts & keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Focus input on Ctrl+K / Cmd+K
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                inputRef.current?.focus();
                setIsOpen(true);
            }

            if (isOpen) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    setIsOpen(false);
                    inputRef.current?.blur();
                } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    if (flatResults.length > 0) {
                        setActiveIdx(prev => (prev + 1) % flatResults.length);
                    }
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    if (flatResults.length > 0) {
                        setActiveIdx(prev => (prev - 1 + flatResults.length) % flatResults.length);
                    }
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    if (flatResults.length > 0 && flatResults[activeIdx]) {
                        const target = flatResults[activeIdx];
                        setIsOpen(false);
                        inputRef.current?.blur();
                        router.visit(target.url);
                    }
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, flatResults, activeIdx]);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchbarRef.current && !searchbarRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const getCategoryIcon = (type) => {
        switch (type) {
            case 'books': return BookOpen;
            case 'orders': return ShoppingBag;
            case 'users': return User;
            case 'riders': return Bike;
            case 'categories': return Layers;
            case 'coupons': return Ticket;
            default: return Search;
        }
    };

    return (
        <div ref={searchbarRef} className="relative w-full">
            {/* Input Element */}
            <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    {isSearching ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                    ) : (
                        <Search className="h-3.5 w-3.5" />
                    )}
                </div>
                <input
                    ref={inputRef}
                    type="text"
                    placeholder="Global search... (Ctrl+K)"
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-1.5 pr-14 pl-9 text-xs text-slate-700 transition-all duration-200 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/10"
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-2.5 gap-1.5">
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                inputRef.current?.focus();
                            }}
                            className="p-0.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
                            title="Clear search"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                    <kbd className="pointer-events-none hidden sm:inline-block rounded border border-slate-200 bg-white px-1.5 text-[8px] font-medium text-slate-400">
                        ⌘K
                    </kbd>
                </div>
            </div>

            {/* Dropdown Overlay */}
            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 w-full bg-white rounded-xl border border-slate-200/80 shadow-2xl overflow-hidden flex flex-col max-h-[380px] z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="flex-grow overflow-y-auto p-3 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                        
                        {/* State 1: Help Tip */}
                        {searchQuery.trim().length < 2 && (
                            <div className="py-3 px-2">
                                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                                    <Command className="h-3 w-3" />
                                    <span>Search Guidelines</span>
                                </div>
                                <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
                                    Type 2+ characters to search across system database.
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                    {[
                                        { label: 'Books', desc: 'Title, Author, ISBN' },
                                        { label: 'Orders', desc: 'Order ID, Customer details' },
                                        { label: 'Users', desc: 'Seller/Customer accounts' },
                                        { label: 'Coupons', desc: 'Promo coupon codes' },
                                    ].map((tip, index) => (
                                        <div key={index} className="p-2 rounded border border-slate-100 bg-slate-50/50">
                                            <p className="text-[10px] font-bold text-slate-700">{tip.label}</p>
                                            <p className="text-[9px] text-slate-400 mt-0.5">{tip.desc}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* State 2: Searching Spinner */}
                        {isSearching && flatResults.length === 0 && (
                            <div className="py-6 text-center text-xs text-slate-450 flex items-center justify-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                <span>Searching database...</span>
                            </div>
                        )}

                        {/* State 3: No Results */}
                        {!isSearching && searchQuery.trim().length >= 2 && flatResults.length === 0 && (
                            <div className="py-8 text-center">
                                <HelpCircle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                                <p className="text-xs font-semibold text-slate-700">No results found</p>
                                <p className="text-[10px] text-slate-450 mt-0.5">
                                    No matches for "<span className="font-bold text-slate-500">{searchQuery}</span>"
                                </p>
                            </div>
                        )}

                        {/* State 4: Results List */}
                        {searchQuery.trim().length >= 2 && flatResults.length > 0 && (
                            <div className="space-y-3.5">
                                {(() => {
                                    let globalItemIndex = 0;
                                    return ['books', 'orders', 'users', 'riders', 'categories', 'coupons'].map(type => {
                                        const items = searchResults[type] || [];
                                        if (items.length === 0) return null;

                                        return (
                                            <div key={type} className="space-y-0.5">
                                                <h4 className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 mb-1 px-2">
                                                    {type === 'books' && 'Books Catalog'}
                                                    {type === 'orders' && 'Orders & Sales'}
                                                    {type === 'users' && 'Sellers & Customers'}
                                                    {type === 'riders' && 'Delivery Riders'}
                                                    {type === 'categories' && 'Book Categories'}
                                                    {type === 'coupons' && 'Discount Coupons'}
                                                </h4>
                                                <div className="space-y-0.5">
                                                    {items.map(item => {
                                                        const currentIndex = globalItemIndex++;
                                                        const isSelected = activeIdx === currentIndex;
                                                        const Icon = getCategoryIcon(type);

                                                        return (
                                                            <div
                                                                key={item.id}
                                                                onClick={() => {
                                                                    setIsOpen(false);
                                                                    inputRef.current?.blur();
                                                                    router.visit(item.url);
                                                                }}
                                                                onMouseEnter={() => setActiveIdx(currentIndex)}
                                                                className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-all cursor-pointer border-l-2 ${
                                                                    isSelected
                                                                        ? 'bg-primary/10 text-primary border-primary font-medium'
                                                                        : 'border-transparent text-slate-750 hover:bg-slate-50'
                                                                }`}
                                                            >
                                                                <div className="flex items-center gap-2.5 min-w-0">
                                                                    <div className={`p-1 rounded bg-slate-50 ${isSelected ? 'bg-white shadow-sm' : ''}`}>
                                                                        <Icon className={`h-3.5 w-3.5 shrink-0 ${isSelected ? 'text-primary' : 'text-slate-400'}`} />
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <p className="font-semibold truncate text-slate-800">
                                                                            {type === 'books' && item.title}
                                                                            {type === 'orders' && `Order #${item.order_number}`}
                                                                            {type === 'users' && item.name}
                                                                            {type === 'riders' && item.name}
                                                                            {type === 'categories' && item.name}
                                                                            {type === 'coupons' && `Coupon: ${item.code}`}
                                                                        </p>
                                                                        <p className={`text-[10px] truncate mt-0.5 ${isSelected ? 'text-primary/80' : 'text-slate-450'}`}>
                                                                            {type === 'books' && `by ${item.author}`}
                                                                            {type === 'orders' && `Customer: ${item.customer_name}`}
                                                                            {type === 'users' && `${item.email} • ${item.detail}`}
                                                                            {type === 'riders' && `${item.email} • Vehicle: ${item.vehicle_number}`}
                                                                            {type === 'categories' && 'System Category'}
                                                                            {type === 'coupons' && `${item.type === 'percentage' ? `${item.value}%` : `₹${item.value}`} Discount`}
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                <div className="text-[10px] shrink-0 font-bold ml-2">
                                                                    {type === 'books' && `₹${item.price}`}
                                                                    {type === 'orders' && (
                                                                        <span className={`px-1.5 py-0.5 rounded border text-[9px] capitalize ${
                                                                            item.status === 'delivered'
                                                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                                                : item.status === 'cancelled'
                                                                                ? 'bg-rose-50 text-rose-700 border-rose-100'
                                                                                : 'bg-amber-50 text-amber-700 border-amber-100'
                                                                        }`}>
                                                                            {item.status}
                                                                        </span>
                                                                    )}
                                                                    {type === 'users' && (
                                                                        <span className={`capitalize px-1.5 py-0.5 rounded text-[9px] border ${
                                                                            item.role === 'seller'
                                                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                                                : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                                                        }`}>
                                                                            {item.role}
                                                                        </span>
                                                                    )}
                                                                    {type === 'riders' && (
                                                                        <span className="px-1.5 py-0.5 bg-slate-100 text-slate-650 rounded text-[9px] border border-slate-200">
                                                                            Rider
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    });
                                })()}
                            </div>
                        )}
                    </div>
                    
                    {/* Footer Guide */}
                    <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-100 text-[9px] text-slate-400 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <span>↑↓ Navigate</span>
                            <span className="h-2 w-px bg-slate-200" />
                            <span>Enter Select</span>
                            <span className="h-2 w-px bg-slate-200" />
                            <span>Esc Close</span>
                        </div>
                        <span className="font-semibold text-slate-400">KitabiAdda</span>
                    </div>
                </div>
            )}
        </div>
    );
}
