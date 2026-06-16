import React, { useState, useRef } from 'react';
import { Link, Head, usePage, router } from '@inertiajs/react';
import toast from 'react-hot-toast';
import WishlistButton from '@/components/WishlistButton';
import BookCard from '@/components/BookCard';
import {
    BookOpen, Star, ArrowRight, ArrowLeft, Heart, Share2,
    Info, Globe, Award, Truck, Ruler, Scale, FileText,
    CheckCircle2, Store, Phone, Mail, MapPin,
    ThumbsUp, RotateCcw, ShieldCheck, BadgePercent,
    CreditCard, Zap, Tag, Clock, ShoppingCart
} from 'lucide-react';
import DiscountBadge from '@/components/DiscountBadge';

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

export default function BookDetailView({ book, relatedBooks = [], combos = [], ...individualProps }) {
    const b = book || individualProps;
    const {
        id, title = 'Untitled Book', author = 'Unknown Author',
        selling_price = 0, mrp = 0, images = [], image_path,
        condition = 'new', category_name,
        stock = 0, publisher, edition, publication_year,
        language = 'English', pages, isbn_10, isbn_13,
        weight, length, breadth, height, description, seller,
    } = b;

    const categoryName = category_name || b.category?.name;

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

    const [selectedImage, setSelectedImage] = useState(null);
    const [prevId, setPrevId] = useState(id);
    const { auth } = usePage().props;
    const isInCart = auth?.cart_book_ids?.includes(id) || false;
    const isLocalDelivery = auth?.default_address?.pincode && seller?.seller?.pincode &&
        String(auth.default_address.pincode).trim() === String(seller.seller.pincode).trim();

    const [manualPincode, setManualPincode] = useState('');
    const [manualDeliveryStatus, setManualDeliveryStatus] = useState(null);
    const [isCheckingPincode, setIsCheckingPincode] = useState(false);
    const [pincodeError, setPincodeError] = useState(null);
    const [manualAreaInfo, setManualAreaInfo] = useState('');

    const handleCheckPincode = async (e) => {
        e.preventDefault();
        setPincodeError(null);
        setManualAreaInfo('');
        const pin = manualPincode.trim();
        if (!pin) {
            setPincodeError('Please enter a pincode.');
            return;
        }

        const pincodeRegex = /^[1-9][0-9]{5}$/;
        if (!pincodeRegex.test(pin)) {
            setPincodeError('Pincode must be 6 digits and cannot start with 0.');
            setManualDeliveryStatus(null);
            return;
        }

        setIsCheckingPincode(true);
        let areaInfo = 'your location';
        try {
            const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
            const data = await res.json();

            if (data && data[0] && data[0].Status === 'Success') {
                const postOffice = data[0].PostOffice?.[0];
                if (postOffice) {
                    areaInfo = `${postOffice.Name}, ${postOffice.District}, ${postOffice.State}`;
                }
            } else {
                setManualDeliveryStatus(null);
                setPincodeError('Enter a valid pincode');
                setIsCheckingPincode(false);
                return;
            }
        } catch (error) {
            // API down/offline, fall back using default 'your location'
        }

        setManualAreaInfo(areaInfo);
        if (seller?.seller?.pincode && String(seller.seller.pincode).trim() === pin) {
            setManualDeliveryStatus('local');
        } else {
            setManualDeliveryStatus('standard');
        }
        setIsCheckingPincode(false);
    };



    const handleAddToCart = () => {
        router.post(route('customer.cart.add', { book: id }), {}, {
            preserveScroll: true,
            preserveState: false,
        });
    };

    if (id !== prevId) {
        setSelectedImage(null);
        setPrevId(id);
    }

    const activeImage = selectedImage || initialImageUrl;
    const [isDescExpanded, setIsDescExpanded] = useState(false);

    const scrollRef = useRef(null);
    const scroll = (direction) => {
        if (scrollRef.current) {
            const { scrollLeft } = scrollRef.current;
            scrollRef.current.scrollTo({
                left: scrollLeft + (direction === 'left' ? -200 : 200),
                behavior: 'smooth'
            });
        }
    };

    const relatedScrollRef = useRef(null);
    const scrollRelated = (direction) => {
        if (relatedScrollRef.current) {
            relatedScrollRef.current.scrollTo({
                left: relatedScrollRef.current.scrollLeft + (direction === 'left' ? -320 : 320),
                behavior: 'smooth'
            });
        }
    };

    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR', maximumFractionDigits: 0,
        }).format(value);

    const discountPercent =
        mrp && selling_price && mrp > selling_price
            ? Math.round(((mrp - selling_price) / mrp) * 100)
            : 0;
    const savedAmount = mrp - selling_price;

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
            <Head title={title ? title.charAt(0).toUpperCase() + title.slice(1) : ''} />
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

            {/* Breadcrumb */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
                <nav className="flex items-center gap-2 text-xs font-medium text-slate-400">
                    <Link href={route('home')} className="hover:text-primary transition-colors">Home</Link>
                    <span>&gt;</span>
                    <Link href={route('home')} className="hover:text-primary transition-colors">Books</Link>
                    {categoryName && (
                        <>
                            <span>&gt;</span>
                            <span className="hover:text-primary cursor-pointer">{categoryName}</span>
                        </>
                    )}
                    <span>&gt;</span>
                    <span className="text-slate-800 font-semibold truncate max-w-[200px] sm:max-w-xs first-letter:uppercase">{title}</span>
                </nav>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

                    {/* LEFT — Gallery */}
                    <div className="lg:col-span-5 lg:sticky lg:top-8 lg:self-start">
                        <div className="relative group rounded-lg bg-white p-6 border border-border overflow-hidden">
                            {discountPercent > 0 && (
                                <div className="absolute top-5 left-5 z-10">
                                    <DiscountBadge
                                        mrp={mrp}
                                        sellingPrice={selling_price}
                                        showIcon={true}
                                        className="px-3 py-1.5 rounded-md text-xs"
                                    />
                                </div>
                            )}

                            <div className="absolute top-5 right-5 z-10 flex flex-col gap-2">
                                <WishlistButton
                                    bookId={id}
                                    className="h-10 w-10 rounded-md border border-slate-200 bg-white/90 backdrop-blur flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
                                    iconClassName="h-5 w-5"
                                    stopPropagation={false}
                                />
                                <button className="h-10 w-10 rounded-md border border-slate-200 bg-white/90 backdrop-blur flex items-center justify-center hover:scale-110 transition-transform">
                                    <Share2 className="h-4 w-4 text-slate-600 cursor-pointer" />
                                </button>
                            </div>

                            <div className="aspect-[3/4] flex items-center justify-center">
                                {activeImage ? (
                                    <img
                                        src={activeImage}
                                        alt={title}
                                        className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="text-center text-slate-400">
                                        <BookOpen className="h-16 w-16 mx-auto mb-2" />
                                        <p className="text-sm">No cover image</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Thumbnails */}
                        {resolvedImages.length > 1 && (
                            <div className="flex gap-3 mt-5 overflow-x-auto pb-2">
                                {resolvedImages.map((img, idx) => {
                                    const imgUrl = getImageUrl(img);
                                    const isActive = activeImage === imgUrl;
                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => setSelectedImage(imgUrl)}
                                            className={`relative h-20 w-20 shrink-0 rounded-lg overflow-hidden border transition-all ${isActive
                                                ? 'border-primary scale-102'
                                                : 'border-slate-200 hover:border-slate-400'
                                                }`}
                                        >
                                            <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                                            {img.is_cover && (
                                                <span className="absolute bottom-0 inset-x-0 bg-black/70 text-white text-[9px] font-semibold py-0.5 text-center">
                                                    COVER
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* RIGHT — Details */}
                    <div className="lg:col-span-7 space-y-6">

                        {/* Title block */}
                        <div>
                            <div className="flex items-center gap-2 flex-wrap mb-3">
                                {categoryName && (
                                    <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-md text-xs font-semibold tracking-wide uppercase">
                                        <Tag className="h-3 w-3" />
                                        {categoryName}
                                    </span>
                                )}
                                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-semibold ${condition === 'new'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-amber-50 text-amber-700'
                                    }`}>
                                    <CheckCircle2 className="h-3 w-3" />
                                    {condition === 'new' ? 'Brand New' : 'Old'}
                                </span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight tracking-tight first-letter:uppercase">
                                {title}
                                <span className="text-slate-400 font-normal text-2xl ml-2">
                                    ({formatEdition(edition)})
                                </span>
                            </h1>

                            <p className="mt-3 text-slate-600">
                                by <span className="text-primary font-semibold capitalize">{author}</span>
                                {publisher && <span className="text-slate-400 capitalize"> · {publisher}</span>}
                                {publication_year && <span className="text-slate-400"> · {publication_year}</span>}
                            </p>

                            {/* Rating */}
                            <div className="mt-4 flex items-center gap-3">
                                <div className="flex items-center gap-1 bg-emerald-600 text-white px-2 py-0.5 rounded-md text-sm font-bold">
                                    4.5 <Star className="h-3 w-3 fill-current" />
                                </div>
                                <div className="flex items-center">
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <Star key={i} className={`h-4 w-4 ${i <= 4 ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`} />
                                    ))}
                                </div>
                                <span className="text-sm text-slate-500">12 Reviews</span>
                            </div>
                        </div>

                        {/* Price card */}
                        <div className="rounded-lg bg-white border border-border p-6">
                            <div className="flex items-baseline gap-3 flex-wrap">
                                <span className="text-4xl font-bold text-slate-900">
                                    {formatCurrency(selling_price)}
                                </span>
                                {mrp > selling_price && (
                                    <>
                                        <span className="text-lg text-slate-400 line-through">
                                            {formatCurrency(mrp)}
                                        </span>
                                        <span className="text-sm font-bold text-emerald-600">
                                            {discountPercent}% off
                                        </span>
                                    </>
                                )}
                            </div>

                            {mrp > selling_price && (
                                <p className="mt-2 text-sm text-emerald-700 font-medium flex items-center gap-1">
                                    <BadgePercent className="h-4 w-4" />
                                    You save {formatCurrency(savedAmount)}
                                </p>
                            )}

                            <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                                <div className="flex items-center justify-between flex-wrap gap-3">
                                    <div className={`flex items-center gap-2 text-sm font-semibold ${stock > 0 ? (stock < 5 ? 'text-amber-600' : 'text-emerald-600') : 'text-rose-500'}`}>
                                        <span className={`h-2 w-2 rounded-full ${stock > 0 ? (stock < 5 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 animate-pulse') : 'bg-rose-500'}`} />
                                        {stock > 0
                                            ? (stock < 5 ? `Only ${stock} left in stock!` : 'In Stock')
                                            : 'Out of Stock'
                                        }
                                    </div>
                                    {stock > 0 && auth?.default_address && (
                                        isLocalDelivery ? (
                                            <div className="flex items-center gap-1.5 text-sm text-emerald-600 font-bold">
                                                <Truck className="h-4 w-4 text-emerald-500 animate-bounce" />
                                                Quick Delivery
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                                <Truck className="h-4 w-4" />
                                                Ships in 2–4 days
                                            </div>
                                        )
                                    )}
                                </div>

                                {stock > 0 && !auth?.default_address && (
                                    <div className="pt-2.5 border-t border-slate-100/50 space-y-2">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <Truck className={`h-4 w-4 ${manualDeliveryStatus === 'local' ? 'text-emerald-500 animate-bounce' : 'text-slate-400'}`} />
                                            {manualDeliveryStatus === 'local' ? (
                                                <span className="text-xs text-emerald-600 font-bold">
                                                    Quick Delivery available for {manualAreaInfo}!
                                                </span>
                                            ) : manualDeliveryStatus === 'standard' ? (
                                                <span className="text-xs text-slate-600 font-medium">
                                                    Standard Delivery for {manualAreaInfo} (Ships in 2-4 days)
                                                </span>
                                            ) : (
                                                <span className="text-xs text-slate-500 font-medium">Check delivery status for your location</span>
                                            )}
                                        </div>
                                        <form onSubmit={handleCheckPincode} className="flex gap-2 items-center">
                                            <input
                                                type="text"
                                                placeholder="Enter 6-digit Pincode"
                                                value={manualPincode}
                                                onChange={(e) => {
                                                    setManualPincode(e.target.value.replace(/\D/g, ''));
                                                    setManualDeliveryStatus(null);
                                                    setPincodeError(null);
                                                }}
                                                maxLength={6}
                                                disabled={isCheckingPincode}
                                                className="rounded-md border border-border bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:border-primary focus:bg-white focus:outline-none w-36 disabled:opacity-75"
                                            />
                                            <button
                                                type="submit"
                                                disabled={isCheckingPincode}
                                                className="bg-primary text-white px-3.5 py-1.5 rounded-md text-xs font-bold hover:bg-primary/95 transition cursor-pointer disabled:opacity-75"
                                            >
                                                {isCheckingPincode ? 'Checking...' : 'Check'}
                                            </button>
                                        </form>
                                        {pincodeError && (
                                            <p className="text-[11px] font-bold text-rose-600 animate-in fade-in slide-in-from-top-1 duration-150">{pincodeError}</p>
                                        )}
                                    </div>
                                )}
                            </div>

                            {stock > 0 ? (
                                <div className="mt-5 pt-5 border-t border-slate-100">
                                    {isInCart ? (
                                        <Link
                                            href="/cart"
                                            className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-md bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-600/95 transition-all duration-200 cursor-pointer"
                                        >
                                            <ShoppingCart className="h-5 w-5" />
                                            <span>Go to Cart</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    ) : (
                                        <button
                                            onClick={handleAddToCart}
                                            className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-md bg-primary text-white font-bold text-sm hover:bg-primary/95 transition-all duration-200 cursor-pointer"
                                        >
                                            <ShoppingCart className="h-5 w-5" />
                                            <span>Add to Cart</span>
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="mt-5 pt-5 border-t border-slate-100">
                                    <button
                                        disabled
                                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-md bg-slate-100 text-slate-400 font-bold text-sm cursor-not-allowed"
                                    >
                                        Out of Stock
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Description */}
                        {description && (
                            <div className="rounded-md bg-white border border-border p-6">
                                <h3 className="flex items-center gap-2 font-semibold text-slate-900 mb-3">
                                    <FileText className="h-4 w-4 text-primary" />
                                    About this book
                                </h3>
                                <p className={`text-sm text-slate-600 leading-relaxed ${!isDescExpanded ? 'line-clamp-4' : ''}`}>
                                    {description}
                                </p>
                                {description.length > 200 && (
                                    <button
                                        onClick={() => setIsDescExpanded(!isDescExpanded)}
                                        className="mt-2 text-primary font-semibold text-sm hover:underline"
                                    >
                                        {isDescExpanded ? 'Show less' : 'Read more →'}
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Spec carousel */}
                        <div className="relative flex items-center gap-2">
                            <button onClick={() => scroll('left')} className="h-9 w-9 shrink-0 rounded-md bg-white ring-1 ring-slate-200 flex items-center justify-center text-slate-500 hover:text-primary hover:ring-primary/40 transition">
                                <ArrowLeft className="h-4 w-4" />
                            </button>

                            <div ref={scrollRef} className="flex gap-3 overflow-x-auto scroll-smooth hide-scrollbar flex-1 py-1.5">
                                {[
                                    { icon: Globe, label: 'Language', value: language },
                                    { icon: Store, label: 'Imprint', value: publisher || 'N/A' },
                                    { icon: Scale, label: 'Weight', value: weight ? `${weight} g` : 'N/A' },
                                    { icon: Ruler, label: 'Dimensions', value: (height || breadth || length) ? `${height ? Math.round(height * 10) : 0}×${breadth ? Math.round(breadth * 10) : 0}×${length ? Math.round(length * 10) : 0} mm` : 'N/A' },
                                    { icon: FileText, label: 'Pages', value: pages || 'N/A' },
                                ].map((spec, i) => (
                                    <div key={i} className="shrink-0 w-32 rounded-md bg-white border border-border p-3 text-center">
                                        <spec.icon className="h-4 w-4 text-primary mx-auto mb-1.5" />
                                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">{spec.label}</p>
                                        <p className="text-sm font-semibold text-slate-800 mt-0.5 truncate">{spec.value}</p>
                                    </div>
                                ))}
                            </div>

                            <button onClick={() => scroll('right')} className="h-9 w-9 shrink-0 rounded-md bg-white border border-border flex items-center justify-center text-slate-500 hover:text-primary hover:border-primary/40 transition">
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
                                <div key={i} className="flex flex-col items-center gap-1.5 p-3 rounded-md bg-white border border-border hover:border-primary/30 transition">
                                    <b.icon className="h-5 w-5 text-primary" />
                                    <span className="text-[10px] font-semibold text-slate-600 text-center">{b.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Product details table */}
                        <div className="rounded-md bg-white border border-border p-6">
                            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <Info className="h-4 w-4 text-primary" />
                                Product Details
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                                {[
                                    ['ISBN-13', isbn_13],
                                    ['ISBN-10', isbn_10],
                                    ['Publisher', publisher ? <span className="capitalize">{publisher}</span> : null],
                                    ['Published', publication_year],
                                    ['Edition', formatEdition(edition)],
                                    ['Language', language],
                                    ['Pages', pages],
                                    ['Weight', weight ? `${weight} g` : null],
                                    ['Length', length ? `${length} cm` : null],
                                    ['Width', breadth ? `${breadth} cm` : null],
                                    ['Height', height ? `${height} cm` : null],
                                ].map(([k, v]) => (
                                    <div key={k} className="flex justify-between py-2 border-b border-slate-100">
                                        <span className="text-slate-500">{k}</span>
                                        <span className="text-slate-900 font-medium">{v || '—'}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Seller card */}
                        {seller && (
                            <div className="rounded-md bg-slate-50 border border-border p-5">
                                <div className="flex items-center gap-2 mb-4">
                                    <Store className="h-4 w-4 text-primary" />
                                    <h3 className="font-semibold text-slate-900 text-sm">Sold by</h3>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="h-14 w-14 shrink-0 rounded-md bg-primary text-white font-bold flex items-center justify-center text-lg">
                                        {(seller?.seller?.shop_name || seller?.name || 'S').substring(0, 2).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-slate-900 truncate">
                                            {seller?.seller?.shop_name || seller?.name || 'Unknown Seller'}
                                        </p>
                                        {seller?.seller?.address && (
                                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                                <MapPin className="h-3 w-3" />
                                                {seller.seller.city}, {seller.seller.state}
                                            </p>
                                        )}
                                        <div className="flex flex-wrap gap-2 mt-3">
                                            {seller?.email && (
                                                <a href={`mailto:${seller.email}`} className="inline-flex items-center gap-1.5 bg-white ring-1 ring-slate-200 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 hover:ring-primary/40 transition">
                                                    <Mail className="h-3 w-3" /> Email
                                                </a>
                                            )}
                                            {seller?.mobile && (
                                                <a href={`tel:${seller.mobile}`} className="inline-flex items-center gap-1.5 bg-white ring-1 ring-slate-200 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 hover:ring-primary/40 transition">
                                                    <Phone className="h-3 w-3" /> +91 {seller.mobile}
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

            {/* ───── BUNDLE & SAVE (COMBOS) ───── */}
            {combos.length > 0 && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
                    <div className="mb-6 border-b border-border pb-4">
                        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                            <Zap className="h-5 w-5 text-amber-500 fill-amber-500/20" />
                            Frequently Bought Together
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">
                            Buy this book as part of a bundle and save even more!
                        </p>
                    </div>

                    <div className="space-y-6">
                        {combos.map((combo) => {
                            const mrpSum = combo.books?.reduce((sum, b) => sum + (b.mrp ?? b.selling_price), 0) || 0;
                            const comboPrice = parseFloat(combo.price);
                            const savings = mrpSum - comboPrice;
                            const discountPercent = mrpSum > comboPrice ? Math.round((savings / mrpSum) * 100) : 0;
                            const isComboInCart = auth?.cart_combo_ids?.includes(combo.id) || false;

                            const handleAddComboToCart = () => {
                                router.post(route('customer.cart.combo.add', combo.id), {}, {
                                    preserveScroll: true,
                                    preserveState: false,
                                });
                            };

                            return (
                                <div key={combo.id} className="bg-white border border-border rounded-xl p-6 shadow-xs hover:shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    {/* Left: Book Cover Stack and Titles */}
                                    <div className="flex-1 flex flex-col sm:flex-row items-center gap-6">
                                        {/* Book Covers Row with Plus Signs */}
                                        <div className="flex items-center gap-3 shrink-0">
                                            {combo.books?.map((comboBook, idx) => {
                                                const bookCover = comboBook.images?.find(img => img.is_cover) || comboBook.images?.[0];
                                                const bookCoverUrl = bookCover
                                                    ? (bookCover.image_path.startsWith('http') ? bookCover.image_path : `/storage/${bookCover.image_path}`)
                                                    : null;

                                                return (
                                                    <React.Fragment key={comboBook.id}>
                                                        {idx > 0 && <span className="text-slate-400 font-bold text-lg px-1">+</span>}
                                                        <Link
                                                            href={route('customer.books.show', comboBook.id)}
                                                            className="relative group w-16 sm:w-20 aspect-[3/4] rounded-lg overflow-hidden border border-slate-100 bg-slate-50 shadow-xs hover:border-primary/40 hover:scale-102 transition-all"
                                                        >
                                                            {bookCoverUrl ? (
                                                                <img
                                                                    src={bookCoverUrl}
                                                                    alt={comboBook.title}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                                    <BookOpen className="h-6 w-6" />
                                                                </div>
                                                            )}
                                                            {comboBook.id === id && (
                                                                <span className="absolute bottom-0 inset-x-0 bg-primary/80 backdrop-blur-xs text-white text-[8px] font-extrabold py-0.5 text-center tracking-wider">
                                                                    THIS ITEM
                                                                </span>
                                                            )}
                                                        </Link>
                                                    </React.Fragment>
                                                );
                                            })}
                                        </div>

                                        {/* Titles list */}
                                        <div className="space-y-1.5 text-center sm:text-left min-w-0">
                                            <Link
                                                href={route('customer.combos.show', combo.id)}
                                                className="inline-block hover:text-primary transition-colors"
                                            >
                                                <h3 className="font-extrabold text-slate-800 text-sm sm:text-base leading-snug first-letter:uppercase">
                                                    {combo.title}
                                                </h3>
                                            </Link>
                                            <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
                                                Includes:{' '}
                                                {combo.books?.map((cb, idx) => (
                                                    <span key={cb.id} className="font-semibold text-slate-650">
                                                        {idx > 0 && ', '}
                                                        <Link href={route('customer.books.show', cb.id)} className="hover:underline hover:text-primary">
                                                            {cb.title}
                                                        </Link>
                                                    </span>
                                                ))}
                                            </p>
                                            {combo.description && (
                                                <p className="text-[11px] text-slate-400 italic line-clamp-1">
                                                    "{combo.description}"
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right: Pricing & CTA */}
                                    <div className="flex flex-col sm:flex-row md:flex-col items-center sm:justify-between md:justify-center gap-4 shrink-0 sm:border-t md:border-t-0 sm:border-slate-100 md:border-none sm:pt-4 md:pt-0">
                                        <div className="text-center sm:text-left md:text-right space-y-1">
                                            <div className="flex items-baseline justify-center sm:justify-start md:justify-end gap-2">
                                                <span className="text-2xl font-extrabold text-slate-900">
                                                    {formatCurrency(comboPrice)}
                                                </span>
                                                {savings > 0 && (
                                                    <span className="text-sm font-semibold text-slate-400 line-through">
                                                        {formatCurrency(mrpSum)}
                                                    </span>
                                                )}
                                            </div>
                                            {savings > 0 && (
                                                <div className="flex items-center justify-center sm:justify-start md:justify-end gap-1.5 text-xs text-emerald-600 font-bold">
                                                    <BadgePercent className="h-4 w-4" />
                                                    <span>Save {formatCurrency(savings)} ({discountPercent}% Off)</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="w-full sm:w-auto md:w-full">
                                            {isComboInCart ? (
                                                <Link
                                                    href="/cart"
                                                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-650 text-white font-bold text-xs rounded-lg shadow-xs transition-all cursor-pointer"
                                                >
                                                    <ShoppingCart className="h-4 w-4" />
                                                    <span>Go to Cart</span>
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </Link>
                                            ) : (
                                                <button
                                                    onClick={handleAddComboToCart}
                                                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/95 text-white font-bold text-xs rounded-lg shadow-xs transition-all cursor-pointer"
                                                >
                                                    <ShoppingCart className="h-4 w-4" />
                                                    <span>Add Bundle to Cart</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ───── RELATED BOOKS CAROUSEL ───── */}
            {relatedBooks.length > 0 && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                                You May Also Like
                            </h2>
                            <p className="text-xs text-slate-400 mt-0.5">
                                More books in the same category
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => scrollRelated('left')}
                                className="h-9 w-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-primary hover:border-primary/40 transition shadow-sm"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </button>
                            <button
                                onClick={() => scrollRelated('right')}
                                className="h-9 w-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-primary hover:border-primary/40 transition shadow-sm"
                            >
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    <div
                        ref={relatedScrollRef}
                        className="flex gap-4 overflow-x-auto scroll-smooth pb-3 hide-scrollbar"
                    >
                        {relatedBooks.map((relBook) => (
                            <div key={relBook.id} className="shrink-0 w-44 sm:w-48">
                                <BookCard book={relBook} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
