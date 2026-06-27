import React from 'react';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ meta, label = 'items' }) {
    if (!meta || meta.last_page <= 1) return null;

    return (
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50/30">
            <p className="text-[10px] font-semibold text-slate-400">
                Page {meta.current_page} of {meta.last_page} • {meta.total} total {label}
            </p>
            <div className="flex items-center gap-1">
                {meta.links.map((link, index) => {
                    const isPrev = index === 0;
                    const isNext = index === meta.links.length - 1;
                    const isCurrent = link.active;

                    return (
                        <Link
                            key={index}
                            href={link.url || '#'}
                            preserveState
                            preserveScroll
                            className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-md text-[10px] font-bold transition-colors ${!link.url
                                ? 'text-slate-350 bg-slate-50/50 border border-slate-200/50 cursor-not-allowed pointer-events-none'
                                : isCurrent
                                    ? 'bg-primary text-white border border-primary'
                                    : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                                }`}
                        >
                            {isPrev ? <ChevronLeft className="h-3.5 w-3.5" /> :
                                isNext ? <ChevronRight className="h-3.5 w-3.5" /> :
                                    <span dangerouslySetInnerHTML={{ __html: link.label }} />}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
