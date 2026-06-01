import React from 'react';
import { Trash2 } from 'lucide-react';

export default function DeleteButton({
    onClick,
    title = "Delete Item",
    className = ""
}) {
    const baseStyle = "inline-flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 bg-white text-rose-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer";
    const combinedClassName = className ? className : baseStyle;

    return (
        <button
            type="button"
            onClick={onClick}
            className={combinedClassName}
            title={title}
        >
            <Trash2 className="h-3.5 w-3.5" />
        </button>
    );
}
