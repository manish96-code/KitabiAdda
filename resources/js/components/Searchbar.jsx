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
            <input
                type="text"
                placeholder={placeholder}
                value={value}
                onChange={onChange ? (e) => onChange(e.target.value) : undefined}
                className={`w-full bg-slate-50 border border-slate-200/80 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:bg-white focus:outline-none focus:ring-1 ${focusClass} ${
                    isMd 
                        ? 'rounded-lg py-2.5 pl-4 pr-10 font-medium' 
                        : 'rounded-lg py-1.5 pl-4 pr-9'
                }`}
            />
            {value && onClear ? (
                <button
                    type="button"
                    onClick={onClear}
                    className="absolute inset-y-0 right-8 flex items-center pr-1 text-slate-400 hover:text-slate-600 transition-colors"
                >
                    <X className="h-3.5 w-3.5" />
                </button>
            ) : null}
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
                <Search className={isMd ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
            </div>
        </div>
    );

    if (onSubmit) {
        return (
            <form onSubmit={onSubmit} className={className}>
                {inputEl}
            </form>
        );
    }

    return (
        <div className={className}>
            {inputEl}
        </div>
    );
}
