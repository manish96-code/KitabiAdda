import React, { useState, useRef, useEffect } from 'react';
import { Link, Head, router } from '@inertiajs/react';
import {
    BookOpen, ArrowLeft, Edit3, Info, Globe, Ruler, Scale,
    FileText, Tag, CheckCircle2, AlertTriangle, Eye, Store,
    Phone, Mail, MapPin, Percent, DollarSign, Archive, Layers,
    Plus, Minus, ArrowRight, Award, RotateCcw, ShieldCheck,
    CreditCard, ThumbsUp, Clock
} from 'lucide-react';
import toast from 'react-hot-toast';

const formatEdition = (val) => {
    if (!val) return 'Paperback';
    const trimmed = String(val).trim();
    const num = parseInt(trimmed, 10);
    if (!isNaN(num) && String(num) === trimmed) {
        let suffix = 'th';
        if (num % 10 === 1 && num % 100 !== 11) suffix = 'st';
        else if (num % 10 === 2 && num % 100 !== 12) suffix = 'nd';
        else if (num % 10 === 3 && num % 100 !== 13) suffix = 'rd';
        return `${num}${suffix} Edition`;
    }
    if (/^\d+$/i.test(trimmed)) {
        const numVal = parseInt(trimmed, 10);
        let suffix = 'th';
        if (numVal % 10 === 1 && numVal % 100 !== 11) suffix = 'st';
        else if (numVal % 10 === 2 && numVal % 100 !== 12) suffix = 'nd';
        else if (numVal % 10 === 3 && numVal % 100 !== 13) suffix = 'rd';
        return `${numVal}${suffix} Edition`;
    }
    if (/^\d+(st|nd|rd|th)$/i.test(trimmed)) {
        return `${trimmed} Edition`;
    }
    return trimmed;
};

export default function BookDetailASCard({
    book,
    backUrl,
    backLabel = 'Back',
    editUrl,
    showSellerInfo = false,
    theme = 'seller',
    reviews = []
}) {
    const {
        id, title = 'Untitled Book', author = 'Unknown Author',
        selling_price = 0, mrp = 0, images = [], image_path,
        condition = 'new', category_name,
        stock = 0, publisher, edition, publication_year,
        language = 'English', pages, isbn_10, isbn_13,
        weight, length, breadth, height, description, seller
    } = book || {};

    const activeVariants = book?.variants ? book.variants.filter(v => v.status === 'active') : [];
    const [selectedVariant, setSelectedVariant] = useState(activeVariants[0] || null);

    useEffect(() => {
        const newActiveVariants = book?.variants ? book.variants.filter(v => v.status === 'active') : [];
        setSelectedVariant(newActiveVariants[0] || null);
    }, [book]);

    const currentSellingPrice = selectedVariant ? Number(selectedVariant.selling_price) : Number(selling_price);
    const currentMrp = selectedVariant ? Number(selectedVariant.mrp) : Number(mrp);
    const currentStock = selectedVariant ? (selectedVariant.stock ?? 9999) : Number(stock);
    const currentPages = selectedVariant ? selectedVariant.pages : pages;
    const currentIsbn10 = selectedVariant ? selectedVariant.isbn_10 : isbn_10;
    const currentIsbn13 = selectedVariant ? selectedVariant.isbn_13 : isbn_13;
    const currentWeight = selectedVariant ? selectedVariant.weight : weight;
    const currentLength = selectedVariant ? selectedVariant.length : length;
    const currentBreadth = selectedVariant ? selectedVariant.breadth : breadth;
    const currentHeight = selectedVariant ? selectedVariant.height : height;
    const currentIsDigital = selectedVariant ? ['ebook', 'audiobook'].includes(selectedVariant.format) : false;

    const authorName = typeof author === 'object' && author !== null ? (author.name || 'Unknown Author') : (author || 'Unknown Author');

    const categoryName = category_name || book?.category?.name;

    const getImageUrl = (img) => {
        if (!img) return null;
        const path = typeof img === 'string' ? img : img.image_path;
        if (!path) return null;
        if (path.startsWith('http')) return path;
        if (path.startsWith('/storage/')) return path;
        if (path.startsWith('storage/')) return `/${path}`;
        return `/storage/${path}`;
    };

    const resolvedImages = images.length > 0
        ? images
        : (image_path ? [{ image_path, is_cover: true }] : []);

    const coverImage = resolvedImages.find((img) => img.is_cover) || resolvedImages[0];
    const initialImageUrl = getImageUrl(coverImage);

    const [activeImage, setActiveImage] = useState(initialImageUrl);
    const [prevId, setPrevId] = useState(id);
    const [isDescExpanded, setIsDescExpanded] = useState(false);
    const scrollRef = useRef(null);
    const [isUpdatingStock, setIsUpdatingStock] = useState(false);
    const [showStockInput, setShowStockInput] = useState(false);

    const [tempStock, setTempStock] = useState(currentStock);
    const [prevStockProp, setPrevStockProp] = useState(currentStock);
    if (currentStock !== prevStockProp) {
        setTempStock(currentStock);
        setPrevStockProp(currentStock);
    }

    const handleStockUpdate = (newStock) => {
        if (newStock < 0) return;
        setIsUpdatingStock(true);
        router.post(route('seller.books.updateStock', id), {
            stock: newStock,
            variant_id: selectedVariant?.id
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setIsUpdatingStock(false);
                setShowStockInput(false);
                toast.success('Stock updated successfully!');
            },
            onError: () => {
                setIsUpdatingStock(false);
                toast.error('Failed to update stock');
            }
        });
    };

    if (id !== prevId) {
        setActiveImage(initialImageUrl);
        setPrevId(id);
    }

    const scroll = (direction) => {
        if (scrollRef.current) {
            const { scrollLeft } = scrollRef.current;
            scrollRef.current.scrollTo({
                left: scrollLeft + (direction === 'left' ? -150 : 150),
                behavior: 'smooth'
            });
        }
    };

    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR', maximumFractionDigits: 0,
        }).format(value);

    const discountPercent =
        currentMrp && currentSellingPrice && currentMrp > currentSellingPrice
            ? Math.round(((currentMrp - currentSellingPrice) / currentMrp) * 100)
            : 0;
    const marginAmount = currentMrp - currentSellingPrice;

    return (
        <div className="bg-slate-50/50 min-h-screen pb-16 pt-6 px-4 sm:px-6 lg:px-8">
            <Head title={`[Dashboard] ${title ? title.charAt(0).toUpperCase() + title.slice(1) : ''}`} />

            <style dangerouslySetInnerHTML={{
                __html: `
                .hide-scrollbar::-webkit-scrollbar {
                    display: none !important;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none !important;
                    scrollbar-width: none !important;
                }
            `}} />

            {/* DASHBOARD TOP HEADER BAR */}
            <div className="max-w-6xl mx-auto mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    {backUrl && (
                        <Link
                            href={backUrl}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors"
                            title={backLabel}
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    )}
                    <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                            Book Administration
                        </span>
                        <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight leading-none mt-1">
                            Book Profile View
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {editUrl && (
                        <Link
                            href={editUrl}
                            className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-md bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
                        >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit Book Listing</span>
                        </Link>
                    )}
                </div>
            </div>

            {/* MAIN TWO COLUMN CONTAINER */}
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* LEFT: Cover Gallery & Quick Specs Summary */}
                <div className="lg:col-span-5 space-y-6">
                    {/* Cover Box */}
                    <div className="rounded-md border border-slate-200 bg-white p-5 flex flex-col items-center">
                        <div className="relative aspect-[3/4] w-full max-w-[280px] bg-slate-50 border border-slate-100 rounded-md overflow-hidden p-4 flex items-center justify-center">
                            {activeImage ? (
                                <img
                                    src={activeImage}
                                    alt={title}
                                    className="max-h-full max-w-full object-contain"
                                />
                            ) : (
                                <div className="text-center text-slate-400">
                                    <BookOpen className="h-16 w-16 mx-auto mb-2 stroke-[1.2]" />
                                    <p className="text-xs font-semibold">No Preview Image</p>
                                </div>
                            )}

                            {discountPercent > 0 && (
                                <div className="absolute top-3 left-3 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded text-[10px] font-extrabold text-rose-600">
                                    {discountPercent}% Off
                                </div>
                            )}
                        </div>

                        {/* Thumbnails */}
                        {resolvedImages.length > 1 && (
                            <div className="flex gap-2.5 mt-4 w-full overflow-x-auto pb-1 hide-scrollbar">
                                {resolvedImages.map((img, idx) => {
                                    const imgUrl = getImageUrl(img);
                                    const isActive = activeImage === imgUrl;
                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => setActiveImage(imgUrl)}
                                            className={`h-14 w-12 shrink-0 rounded border p-1 transition-all bg-slate-50 flex items-center justify-center ${isActive
                                                ? 'border-indigo-600 ring-2 ring-indigo-500/10'
                                                : 'border-slate-200 hover:border-slate-400'
                                                }`}
                                        >
                                            <img src={imgUrl} alt="" className="max-h-full max-w-full object-contain" />
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Stock & Availability Card */}
                    <div className="rounded-md border border-slate-200 bg-white p-5 space-y-4">
                        <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
                            <Archive className="h-4 w-4 text-indigo-500" />
                            Inventory Status
                        </h3>
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 font-semibold">Stock Quantity:</span>
                            <div className="flex items-center gap-2">
                                <span className={`h-2 w-2 rounded-full ${currentIsDigital ? 'bg-indigo-500' : (currentStock > 0 ? 'bg-emerald-500' : 'bg-rose-500')}`} />
                                <span className="text-sm font-extrabold text-slate-800">
                                    {currentIsDigital ? 'Unlimited (Digital)' : (currentStock > 0 ? `${currentStock} Unit(s) Available` : 'Out of Stock')}
                                </span>
                            </div>
                        </div>

                        {theme === 'seller' && !currentIsDigital && (
                            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
                                <span className="text-xs text-slate-500 font-semibold">Quick Stock Update:</span>
                                {!showStockInput ? (
                                    <button
                                        type="button"
                                        onClick={() => setShowStockInput(true)}
                                        className="inline-flex h-7 px-3 items-center justify-center rounded border border-indigo-200 bg-indigo-50 text-[10px] font-bold text-indigo-600 hover:bg-indigo-100 hover:border-indigo-300 transition cursor-pointer"
                                    >
                                        Add Stock
                                    </button>
                                ) : (
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            const parsed = parseInt(tempStock, 10);
                                            if (isNaN(parsed) || parsed < 0) {
                                                toast.error('Please enter a valid stock quantity');
                                                return;
                                            }
                                            handleStockUpdate(parsed);
                                        }}
                                        className="flex items-center gap-1.5"
                                    >
                                        <input
                                            type="number"
                                            min="0"
                                            value={tempStock}
                                            onChange={(e) => setTempStock(e.target.value)}
                                            disabled={isUpdatingStock}
                                            className="w-16 h-7 text-center text-xs font-bold text-slate-800 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            autoFocus
                                        />
                                        <button
                                            type="submit"
                                            disabled={isUpdatingStock || parseInt(tempStock, 10) === currentStock}
                                            className="h-7 px-2.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer flex items-center justify-center"
                                        >
                                            Update
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowStockInput(false);
                                                setTempStock(currentStock);
                                            }}
                                            disabled={isUpdatingStock}
                                            className="h-7 px-2 rounded bg-slate-50 border border-slate-200 text-slate-500 hover:bg-slate-100 text-[10px] font-semibold transition cursor-pointer flex items-center justify-center"
                                        >
                                            Cancel
                                        </button>
                                    </form>
                                )}
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4 pt-2">
                            <div className="bg-slate-50 border border-slate-100 p-3 rounded-md text-center">
                                <span className="text-[10px] text-slate-400 uppercase font-extrabold">Price Markup</span>
                                <p className="text-sm font-extrabold text-slate-800 mt-1">{formatCurrency(currentSellingPrice)}</p>
                            </div>
                            <div className="bg-slate-50 border border-slate-100 p-3 rounded-md text-center">
                                <span className="text-[10px] text-slate-400 uppercase font-extrabold">List Price (MRP)</span>
                                <p className="text-sm font-bold text-slate-500 line-through mt-1">{formatCurrency(currentMrp)}</p>
                            </div>
                        </div>
                    </div>

                    {/* CUSTOMER REVIEWS (Visible in Admin context) */}
                    {theme === 'admin' && (
                        <div className="rounded-md border border-slate-200 bg-white p-6 space-y-4">
                            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2.5 mb-3">
                                <Award className="h-4 w-4 text-indigo-500" />
                                Customer Reviews ({reviews?.length || 0})
                            </h3>
                            
                            {reviews && reviews.length > 0 ? (
                                <div className="space-y-4 divide-y divide-slate-100">
                                    {reviews.map((review) => {
                                        const initials = review.user?.name
                                            ? review.user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
                                            : 'CU';
                                        return (
                                            <div key={review.id} className="pt-4 first:pt-0 space-y-2 text-xs">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        {review.user?.profile_image ? (
                                                            <img
                                                                src={review.user.profile_image}
                                                                alt={review.user.name}
                                                                className="h-8 w-8 rounded-full object-cover border border-slate-100 bg-white"
                                                            />
                                                        ) : (
                                                            <div className="h-8 w-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-[9px] w-8 h-8 shrink-0">
                                                                {initials}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="font-bold text-slate-800 capitalize">{review.user?.name || 'Customer'}</p>
                                                            <p className="text-[9px] font-semibold text-slate-400">
                                                                {new Date(review.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="flex items-center text-amber-500">
                                                        {Array.from({ length: 5 }).map((_, i) => (
                                                            <svg
                                                                key={i}
                                                                className={`h-3 w-3 ${i < review.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-200'}`}
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                viewBox="0 0 24 24"
                                                                fill="none"
                                                                stroke="currentColor"
                                                                strokeWidth="2"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                            >
                                                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                                            </svg>
                                                        ))}
                                                    </div>
                                                </div>
                                                {review.comment && (
                                                    <p className="text-slate-600 font-medium pl-1 leading-relaxed whitespace-pre-line bg-slate-50 p-2.5 rounded-lg border border-slate-100/50 mt-1 leading-normal">
                                                        "{review.comment}"
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="text-xs text-slate-400 font-semibold italic text-center py-4">No reviews have been written for this book yet.</p>
                            )}
                        </div>
                    )}

                </div>

                {/* RIGHT: Detailed Profile Information */}
                <div className="lg:col-span-7 space-y-6">
                    {/* General Book Header Card */}
                    <div className="rounded-md border border-slate-200 bg-white p-6 space-y-4">
                        <div className="flex items-center gap-2 flex-wrap">
                            {categoryName && (
                                <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border border-indigo-100/50">
                                    <Tag className="h-3 w-3" />
                                    {categoryName}
                                </span>
                            )}
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${condition === 'new'
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                : 'bg-amber-50 text-amber-600 border-amber-100'
                                }`}>
                                <CheckCircle2 className="h-3 w-3" />
                                {condition === 'new' ? 'Brand New' : 'Used/Refurbished'}
                            </span>
                        </div>

                        <div>
                            <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-tight first-letter:uppercase">
                                {title}
                                <span className="text-slate-400 font-normal text-lg ml-2">
                                    ({selectedVariant ? (selectedVariant.format === 'ebook' ? 'E-Book' : selectedVariant.format.charAt(0).toUpperCase() + selectedVariant.format.slice(1)) : formatEdition(edition)})
                                </span>
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">
                                by <span className="text-indigo-600 font-semibold capitalize">{authorName}</span>
                                {publisher && <span className="text-slate-400 capitalize"> · {publisher}</span>}
                                {publication_year && <span className="text-slate-400"> · {publication_year}</span>}
                            </p>
                        </div>

                        {activeVariants.length > 0 && (
                            <div className="pt-4 border-t border-slate-100 space-y-2.5">
                                <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Book Format</h3>
                                <div className="flex flex-wrap gap-2">
                                    {activeVariants.map((v) => {
                                        const isSelected = selectedVariant?.id === v.id;
                                        return (
                                            <button
                                                key={v.id}
                                                type="button"
                                                onClick={() => setSelectedVariant(v)}
                                                className={`px-3 py-1.5 rounded-lg border text-xs font-bold capitalize transition-all cursor-pointer ${
                                                    isSelected
                                                        ? 'bg-indigo-50 border-indigo-500 text-indigo-600 shadow-3xs'
                                                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-350'
                                                }`}
                                            >
                                                {v.format === 'ebook' ? 'E-Book (Digital)' : v.format === 'audiobook' ? 'Audiobook (Digital)' : v.format}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Spec carousel */}
                    <div className="relative flex items-center gap-2">
                        <button onClick={() => scroll('left')} className="h-9 w-9 shrink-0 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:border-indigo-600/40 transition">
                            <ArrowLeft className="h-4 w-4" />
                        </button>

                        <div ref={scrollRef} className="flex gap-3 overflow-x-auto scroll-smooth hide-scrollbar flex-1 py-1.5">
                            {[
                                { icon: Globe, label: 'Language', value: language },
                                { icon: Store, label: 'Publisher', value: publisher || 'N/A' },
                                { icon: Scale, label: 'Weight', value: currentIsDigital ? 'N/A (Digital)' : (currentWeight ? `${currentWeight} g` : 'N/A') },
                                { icon: Ruler, label: 'Dimensions', value: currentIsDigital ? 'N/A (Digital)' : ((currentHeight || currentBreadth || currentLength) ? `${currentHeight ? Math.round(currentHeight * 10) : 0}×${currentBreadth ? Math.round(currentBreadth * 10) : 0}×${currentLength ? Math.round(currentLength * 10) : 0} mm` : 'N/A') },
                                { icon: FileText, label: 'Pages', value: currentPages || 'N/A' },
                            ].map((spec, i) => (
                                <div key={i} className="shrink-0 w-32 rounded-md bg-white border border-slate-200 p-3 text-center">
                                    <spec.icon className="h-4 w-4 text-indigo-500 mx-auto mb-1.5" />
                                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">{spec.label}</p>
                                    <p className="text-sm font-semibold text-slate-800 mt-0.5 truncate capitalize">{spec.value}</p>
                                </div>
                            ))}
                        </div>

                        <button onClick={() => scroll('right')} className="h-9 w-9 shrink-0 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:border-indigo-600/40 transition">
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Trust badges */}
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                        {[
                            { icon: Award, label: 'Premium' },
                            { icon: RotateCcw, label: 'Easy Return' },
                            { icon: ShieldCheck, label: 'Certified' },
                            { icon: CreditCard, label: 'Secure Pay' },
                            { icon: ThumbsUp, label: 'Money Back' },
                            { icon: Clock, label: 'On Time' },
                        ].map((b, i) => (
                            <div key={i} className="flex flex-col items-center gap-1.5 p-3 rounded-md bg-white border border-slate-200 hover:border-indigo-600/30 transition">
                                <b.icon className="h-5 w-5 text-indigo-500" />
                                <span className="text-[10px] font-semibold text-slate-600 text-center">{b.label}</span>
                            </div>
                        ))}
                    </div>

                    {/* Book Metadata details */}
                    <div className="rounded-md border border-slate-200 bg-white p-6 space-y-4">
                        <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
                            <Layers className="h-4 w-4 text-indigo-500" />
                            Technical Specifications
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-xs">
                            {[
                                ['ISBN-13', currentIsbn13],
                                ['ISBN-10', currentIsbn10],
                                ['Publisher', publisher ? <span className="capitalize">{publisher}</span> : null],
                                ['Published', publication_year],
                                ['Edition', selectedVariant ? (selectedVariant.format === 'ebook' ? 'E-Book' : selectedVariant.format.charAt(0).toUpperCase() + selectedVariant.format.slice(1)) : formatEdition(edition)],
                                ['Language', language],
                                ['Pages', currentPages],
                                ['Weight', currentIsDigital ? 'N/A (Digital)' : (currentWeight ? `${currentWeight} g` : null)],
                                ['Length', currentIsDigital ? 'N/A (Digital)' : (currentLength ? `${currentLength} cm` : null)],
                                ['Width', currentIsDigital ? 'N/A (Digital)' : (currentBreadth ? `${currentBreadth} cm` : null)],
                                ['Height', currentIsDigital ? 'N/A (Digital)' : (currentHeight ? `${currentHeight} cm` : null)],
                            ].map(([k, v]) => (
                                <div key={k} className="flex justify-between py-2 border-b border-slate-50">
                                    <span className="text-slate-400 font-medium">{k}</span>
                                    <span className="text-slate-700 font-bold">{v || '—'}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Book Description details */}
                    {description && (
                        <div className="rounded-md border border-slate-200 bg-white p-6">
                            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2.5 mb-3">
                                <FileText className="h-4 w-4 text-indigo-500" />
                                Book Description
                            </h3>
                            <p className={`text-xs text-slate-600 leading-relaxed ${!isDescExpanded ? 'line-clamp-4' : ''}`}>
                                {description}
                            </p>
                            {description.length > 220 && (
                                <button
                                    onClick={() => setIsDescExpanded(!isDescExpanded)}
                                    className="mt-2 text-indigo-600 font-bold text-xs hover:underline cursor-pointer focus:outline-none"
                                >
                                    {isDescExpanded ? 'Show less Description' : 'Show Full Description →'}
                                </button>
                            )}
                        </div>
                    )}

                    {/* SELLER SUMMARY (Visible in Admin context) */}
                    {showSellerInfo && seller && (
                        <div className="rounded-md border border-slate-200 bg-indigo-50/20 p-6 space-y-4">
                            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-indigo-100/50 pb-2.5">
                                <Store className="h-4 w-4 text-indigo-500" />
                                Vendor Listing Details
                            </h3>

                            <div className="flex items-start gap-4">
                                <div className="h-12 w-12 shrink-0 rounded-md bg-indigo-600 text-white font-extrabold flex items-center justify-center text-sm shadow-sm">
                                    {(seller?.seller?.shop_name || seller?.name || 'S').substring(0, 2).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0 space-y-2">
                                    <div>
                                        <p className="font-extrabold text-slate-800 text-sm truncate">
                                            {seller?.seller?.shop_name || seller?.name || 'Unknown Seller'}
                                        </p>
                                        {seller?.seller?.address && (
                                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 font-medium">
                                                <MapPin className="h-3 w-3 text-slate-400" />
                                                {seller.seller.address}, {seller.seller.city}, {seller.seller.state} — {seller.seller.pincode}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2.5 pt-1">
                                        {seller?.email && (
                                            <a href={`mailto:${seller.email}`} className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-md text-[10px] font-bold text-slate-600 hover:border-indigo-400 hover:text-indigo-600 transition-colors">
                                                <Mail className="h-3 w-3" /> Email Vendor
                                            </a>
                                        )}
                                        {seller?.mobile && (
                                            <a href={`tel:${seller.mobile}`} className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-md text-[10px] font-bold text-slate-600 hover:border-indigo-400 hover:text-indigo-600 transition-colors">
                                                <Phone className="h-3 w-3" /> Call +91 {seller.mobile}
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                </div>

            </div>
        </div>
    );
}
