import React from 'react';
import { Loader2 } from 'lucide-react';

export default function ActionButton({
    onClick,
    type = 'button',
    disabled = false,
    loading = false,
    icon: Icon,
    children,
    variant = 'emerald',
    className = ''
}) {
    const baseStyle = "inline-flex h-10 px-5 items-center justify-center gap-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed";
    
    const variants = {
        emerald: "bg-emerald-600 text-white shadow-md shadow-emerald-600/10 hover:bg-emerald-700",
        rose: "bg-rose-600 text-white shadow-md shadow-rose-600/10 hover:bg-rose-700",
        primary: "bg-primary text-white shadow-md shadow-primary/20 hover:bg-primary/90",
        white: "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            className={`${baseStyle} ${variants[variant] || variants.white} ${className}`}
        >
            {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : Icon ? (
                <Icon className="h-4 w-4" />
            ) : null}
            <span>{children}</span>
        </button>
    );
}
