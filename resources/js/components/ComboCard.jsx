import React from 'react';
import { Link } from '@inertiajs/react';
import { BookOpen, Layers } from 'lucide-react';

export default function ComboCard({ combo }) {
    const { id, title = 'Book Combo', price = 0, books = [] } = combo;

    const getImageUrl = (img) => {
        if (!img) return null;
        const path = typeof img === 'string' ? img : img.image_path;
        if (!path) return null;
        if (path.startsWith('http')) return path;
        if (path.startsWith('/storage/')) return path;
        if (path.startsWith('storage/')) return `/${path}`;
        return `/storage/${path}`;
    };

    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR', maximumFractionDigits: 0,
        }).format(value);

    // Calculate sum of MRP/price of individual books
    const mrpSum = books.reduce((sum, b) => sum + (b.mrp ?? b.selling_price), 0);
    const savings = mrpSum - price;
    const discountPercent = mrpSum > price ? Math.round((savings / mrpSum) * 100) : 0;

    return (
        <Link
            href={route('customer.combos.show', id)}
            className="group relative flex flex-col bg-white rounded-xl border border-slate-200 hover:border-primary/50 overflow-hidden transition-all duration-300 hover:-translate-y-1 shadow-xs hover:shadow-md"
        >
            {/* ── Collage Image Area ── */}
            <div className="relative aspect-[4/5] bg-slate-50 flex items-center justify-center p-6 overflow-hidden select-none">
                {/* Discount Badge */}
                {discountPercent > 0 && (
                    <div className="absolute top-4 left-4 z-30 bg-emerald-600 text-white font-bold text-[10px] px-2.5 py-1 rounded-md shadow-sm">
                        SAVE {discountPercent}%
                    </div>
                )}

                {/* Bundle Indicator */}
                <div className="absolute top-4 right-4 z-30 bg-primary/10 text-primary p-1.5 rounded-full shadow-xs">
                    <Layers className="h-4 w-4" />
                </div>

                {/* Overlapping Book Stack */}
                <div className="relative w-full h-full flex items-center justify-center">
                    {books.length === 0 ? (
                        <div className="flex flex-col items-center text-slate-300">
                            <BookOpen className="h-12 w-12 mb-2 stroke-[1.5]" />
                            <span className="text-xs">Empty Bundle</span>
                        </div>
                    ) : books.length === 1 ? (
                        // 1 Book (Fallback)
                        (() => {
                            const cover = books[0].images?.find(img => img.is_cover) || books[0].images?.[0];
                            const imgUrl = getImageUrl(cover);
                            return imgUrl ? (
                                <img
                                    src={imgUrl}
                                    alt={books[0].title}
                                    className="h-4/5 object-contain shadow-md rounded transition-transform duration-500 group-hover:scale-105"
                                />
                            ) : (
                                <div className="text-slate-300 flex flex-col items-center">
                                    <BookOpen className="h-12 w-12" />
                                </div>
                            );
                        })()
                    ) : books.length === 2 ? (
                        // 2 Books Overlapping
                        (() => {
                            const cover1 = books[0].images?.find(img => img.is_cover) || books[0].images?.[0];
                            const cover2 = books[1].images?.find(img => img.is_cover) || books[1].images?.[0];
                            const imgUrl1 = getImageUrl(cover1);
                            const imgUrl2 = getImageUrl(cover2);

                            return (
                                <div className="relative w-full h-full flex items-center justify-center">
                                    {/* Back Book */}
                                    <div className="absolute w-[45%] aspect-[3/4] bg-slate-200 shadow-sm rounded overflow-hidden -rotate-6 -translate-x-6 scale-95 group-hover:-rotate-12 group-hover:-translate-x-10 transition-all duration-300">
                                        {imgUrl1 ? (
                                            <img src={imgUrl1} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-slate-300 flex items-center justify-center"><BookOpen className="h-6 w-6 text-slate-400" /></div>
                                        )}
                                    </div>
                                    {/* Front Book */}
                                    <div className="absolute w-[45%] aspect-[3/4] bg-slate-100 shadow-lg rounded overflow-hidden rotate-6 translate-x-6 z-10 scale-100 group-hover:rotate-12 group-hover:translate-x-10 transition-all duration-300">
                                        {imgUrl2 ? (
                                            <img src={imgUrl2} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-slate-300 flex items-center justify-center"><BookOpen className="h-6 w-6 text-slate-400" /></div>
                                        )}
                                    </div>
                                </div>
                            );
                        })()
                    ) : (
                        // 3 or more Books Stacked
                        (() => {
                            const cover1 = books[0].images?.find(img => img.is_cover) || books[0].images?.[0];
                            const cover2 = books[1].images?.find(img => img.is_cover) || books[1].images?.[0];
                            const cover3 = books[2].images?.find(img => img.is_cover) || books[2].images?.[0];
                            const imgUrl1 = getImageUrl(cover1);
                            const imgUrl2 = getImageUrl(cover2);
                            const imgUrl3 = getImageUrl(cover3);

                            return (
                                <div className="relative w-full h-full flex items-center justify-center">
                                    {/* Left Book */}
                                    <div className="absolute w-[40%] aspect-[3/4] bg-slate-200 shadow-sm rounded overflow-hidden -rotate-12 -translate-x-10 scale-90 opacity-80 group-hover:-rotate-18 group-hover:-translate-x-14 transition-all duration-300">
                                        {imgUrl1 ? (
                                            <img src={imgUrl1} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-slate-300 flex items-center justify-center"><BookOpen className="h-5 w-5 text-slate-400" /></div>
                                        )}
                                    </div>
                                    {/* Right Book */}
                                    <div className="absolute w-[40%] aspect-[3/4] bg-slate-200 shadow-sm rounded overflow-hidden rotate-12 translate-x-10 scale-90 opacity-80 group-hover:rotate-18 group-hover:translate-x-14 transition-all duration-300">
                                        {imgUrl3 ? (
                                            <img src={imgUrl3} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-slate-300 flex items-center justify-center"><BookOpen className="h-5 w-5 text-slate-400" /></div>
                                        )}
                                    </div>
                                    {/* Center Book (Front) */}
                                    <div className="absolute w-[42%] aspect-[3/4] bg-slate-100 shadow-xl rounded overflow-hidden z-10 scale-105 group-hover:scale-110 transition-all duration-300">
                                        {imgUrl2 ? (
                                            <img src={imgUrl2} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-slate-300 flex items-center justify-center"><BookOpen className="h-6 w-6 text-slate-400" /></div>
                                        )}
                                    </div>
                                </div>
                            );
                        })()
                    )}
                </div>
            </div>

            {/* ── Combo Info ── */}
            <div className="p-5 flex flex-col flex-grow bg-white border-t border-slate-50">
                <span className="text-[9px] tracking-[0.12em] font-extrabold text-primary mb-1.5 uppercase flex items-center gap-1">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                    COMBO BUNDLE ({books.length} Books)
                </span>

                <h3
                    className="text-sm font-extrabold text-foreground mb-1 leading-snug line-clamp-1 group-hover:text-primary transition-colors first-letter:uppercase"
                    style={{ fontFamily: '"Libre Baskerville", "Georgia", serif' }}
                >
                    {title}
                </h3>

                <p className="text-[11px] text-slate-400 mb-4 truncate font-medium">
                    {books.map(b => b.title).join(' + ')}
                </p>

                <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-extrabold text-foreground">
                            {formatCurrency(price)}
                        </span>
                        {mrpSum > price && (
                            <span className="text-xs font-semibold text-slate-400 line-through">
                                {formatCurrency(mrpSum)}
                            </span>
                        )}
                    </div>
                    {savings > 0 && (
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                            Save {formatCurrency(savings)}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}
