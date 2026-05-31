import React from 'react';
import { Search, X } from 'lucide-react';

export default function Searchbar({
    value = '',
    onChange,
    placeholder = 'Search...',
    onSubmit,
    onClear,
    className = 'max-w-xs w-full',
    size = 'sm',
    focusClass = 'focus:border-indigo-500 focus:ring-indigo-500',
    buttonClass = 'bg-indigo-600 hover:bg-indigo-700'
}) {
    const isMd = size === 'md';
    
    const inputEl = (
        <div className="relative w-full">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className={isMd ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
            </div>
            <input
                type="text"
                placeholder={placeholder}
                value={value}
                onChange={onChange ? (e) => onChange(e.target.value) : undefined}
                className={`w-full bg-white border border-slate-200 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:outline-none focus:ring-1 shadow-xs ${focusClass} ${
                    isMd 
                        ? 'rounded-xl py-2.5 pl-10 pr-8 font-medium' 
                        : 'rounded-lg py-1.5 pl-9 pr-8'
                }`}
            />
            {value && onClear && (
                <button
                    type="button"
                    onClick={onClear}
                    className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-slate-400 hover:text-slate-605 transition-colors"
                >
                    <X className="h-3.5 w-3.5" />
                </button>
            )}
        </div>
    );

    if (onSubmit) {
        return (
            <form onSubmit={onSubmit} className={`flex items-center gap-2 ${className}`}>
                {inputEl}
                <button 
                    type="submit" 
                    className={`px-4 py-1.5 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm shrink-0 ${buttonClass}`}
                >
                    Search
                </button>
            </form>
        );
    }

    return (
        <div className={className}>
            {inputEl}
        </div>
    );
}
