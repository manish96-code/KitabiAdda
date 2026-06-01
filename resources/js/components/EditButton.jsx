import React from 'react';
import { Link } from '@inertiajs/react';
import { Edit3 } from 'lucide-react';

export default function EditButton({
    href,
    onClick,
    title = "Edit Details",
    className = ""
}) {
    const baseStyle = "inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-primary transition-colors cursor-pointer";
    
    const Tag = href ? Link : 'button';
    const tagProps = href ? { href } : { type: 'button', onClick };

    return (
        <Tag
            className={className || baseStyle}
            title={title}
            {...tagProps}
        >
            <Edit3 className="h-3.5 w-3.5" />
        </Tag>
    );
}
