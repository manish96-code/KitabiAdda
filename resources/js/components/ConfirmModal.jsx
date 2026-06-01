import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title = "Are you sure?",
    message = "This action cannot be undone. Please confirm if you wish to proceed.",
    confirmText = "Delete",
    cancelText = "Cancel",
    isProcessing = false
}) {
    // Prevent background scrolling when open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
            {/* Backdrop with elegant blur */}
            <div 
                className="absolute inset-0 bg-slate-900/45 backdrop-blur-xs transition-opacity duration-300"
                onClick={isProcessing ? null : onClose}
            />

            {/* Modal Body */}
            <div className="relative w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all border border-slate-100 scale-in-center">
                
                {/* Close Button */}
                <button
                    type="button"
                    onClick={onClose}
                    disabled={isProcessing}
                    className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors disabled:opacity-50 cursor-pointer"
                >
                    <X className="h-4 w-4" />
                </button>

                <div className="flex gap-4 items-start mt-2">
                    {/* Icon container */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100/50">
                        <AlertTriangle className="h-5 w-5" />
                    </div>

                    {/* Text content */}
                    <div className="space-y-1">
                        <h3 className="text-sm font-extrabold text-slate-800 tracking-tight leading-snug">
                            {title}
                        </h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                            {message}
                        </p>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isProcessing}
                        className="inline-flex h-9 px-4 items-center justify-center rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isProcessing}
                        className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-xl bg-rose-600 text-xs font-bold text-white shadow-md shadow-rose-600/10 hover:bg-rose-700 transition-all disabled:opacity-55 cursor-pointer active:scale-95"
                    >
                        {isProcessing ? (
                            <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : null}
                        <span>{confirmText}</span>
                    </button>
                </div>

            </div>
        </div>
    );
}
