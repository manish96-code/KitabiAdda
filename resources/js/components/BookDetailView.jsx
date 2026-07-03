import React, { useState, useRef, useEffect } from 'react';
import { Link, Head, usePage, router, useForm } from '@inertiajs/react';
import toast from 'react-hot-toast';
import WishlistButton from '@/components/WishlistButton';
import BookCard from '@/components/BookCard';
import BookCarousel from '@/components/BookCarousel';
import {
    BookOpen, Star, ArrowRight, ArrowLeft, Heart, Share2,
    Info, Globe, Award, Truck, Ruler, Scale, FileText,
    CheckCircle2, Store, Phone, Mail, MapPin,
    ThumbsUp, RotateCcw, ShieldCheck, BadgePercent,
    CreditCard, Zap, Tag, Clock, ShoppingCart, Plus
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

export default function BookDetailView({ book, relatedBooks = [], categoryPath = [], reviews = [], canReview = false, ...individualProps }) {
    const b = book || individualProps;
    const {
        id, title = 'Untitled Book', author = 'Unknown Author',
        selling_price = 0, mrp = 0, images = [], image_path,
        condition = 'new', category_name,
        stock = 0, publisher, edition, publication_year,
        language = 'English', pages, isbn_10, isbn_13,
        weight, length, breadth, height, description, seller,
    } = b;

    const authorName = typeof author === 'object' && author !== null ? (author.name || 'Unknown Author') : (author || 'Unknown Author');
    const authorAbout = typeof author === 'object' && author !== null ? (author.about || 'Detail not available') : 'Detail not available';
    const authorPhoto = typeof author === 'object' && author !== null && author.photo ? author.photo : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80';

    const categoryName = category_name || b.category?.name;
    const parentCategory = b.category?.parent;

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
    const [mainImageLoaded, setMainImageLoaded] = useState(false);
    const [startMainImage, setStartMainImage] = useState(false);

    // Defer main image — text/details render first
    useEffect(() => {
        const timer = setTimeout(() => setStartMainImage(true), 150);
        return () => clearTimeout(timer);
    }, []);

    const [activeTab, setActiveTab] = useState('Product Description');
    const [prevId, setPrevId] = useState(id);
    const { auth, settings } = usePage().props;

    const activeVariants = b.variants ? b.variants.filter(v => v.status === 'active') : [];
    const [selectedVariant, setSelectedVariant] = useState(activeVariants[0] || null);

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

    const isInCart = selectedVariant 
        ? auth?.cart_book_variant_ids?.includes(selectedVariant.id)
        : (auth?.cart_book_ids?.includes(id) || false);
    const comboDiscountPercent = settings?.combo_discount !== undefined ? Number(settings.combo_discount) : 10;

    const reviewForm = useForm({
        rating: 5,
        comment: '',
    });

    const handleReviewSubmit = (e) => {
        e.preventDefault();
        reviewForm.post(route('customer.books.reviews.store', id), {
            preserveScroll: true,
            onSuccess: () => {
                reviewForm.reset('comment', 'rating');
            },
        });
    };

    // Get combo partners (actual relatedBooks)
    const getComboBooks = () => {
        return (relatedBooks || []).slice(0, 2);
    };

    const comboPartners = getComboBooks();
    const [selectedComboIds, setSelectedComboIds] = useState([id, ...comboPartners.map(p => p.id)]);

    useEffect(() => {
        setSelectedComboIds([id, ...comboPartners.map(p => p.id)]);
        const newActiveVariants = b.variants ? b.variants.filter(v => v.status === 'active') : [];
        setSelectedVariant(newActiveVariants[0] || null);
    }, [id, relatedBooks]);

    const toggleComboSelection = (bookId) => {
        if (bookId === id) return;
        setSelectedComboIds(prev =>
            prev.includes(bookId)
                ? prev.filter(x => x !== bookId)
                : [...prev, bookId]
        );
    };

    const allComboBooks = [b, ...comboPartners];
    const selectedComboBooks = allComboBooks.filter(book => selectedComboIds.includes(book.id));
    const totalSellingPrice = selectedComboBooks.reduce((sum, book) => sum + Number(book.selling_price || 0), 0);
    const totalMrp = selectedComboBooks.reduce((sum, book) => sum + Number(book.mrp || book.selling_price || 0), 0);
    const discountFactor = selectedComboBooks.length > 1 ? (1 - comboDiscountPercent / 100) : 1.0;
    const finalComboPrice = Math.round(totalSellingPrice * discountFactor);
    const comboDiscountAmount = totalSellingPrice - finalComboPrice;
    const totalSavings = (totalMrp - totalSellingPrice) + comboDiscountAmount;

    const handleBuyCombo = () => {
        router.post(route('customer.cart.addMultiple'), {
            book_ids: selectedComboIds
        });
    };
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
        if (isInCart) {
            router.get(route('customer.cart.index'));
        } else {
            router.post(route('customer.cart.add', { book: id }), {
                variant_id: selectedVariant?.id
            }, {
                preserveScroll: true,
                preserveState: false,
            });
        }
    };

    const handleBuyNow = () => {
        const checkoutUrl = route('customer.checkout') + '?buy_now_book_id=' + id + '&buy_now_variant_id=' + (selectedVariant?.id || '');
        if (isInCart) {
            router.get(checkoutUrl);
        } else {
            router.post(route('customer.cart.add', { book: id }), {
                variant_id: selectedVariant?.id
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    router.get(checkoutUrl);
                }
            });
        }
    };

    if (id !== prevId) {
        setSelectedImage(null);
        setPrevId(id);
    }

    const activeImage = selectedImage || initialImageUrl;

    // Reset image loaded state when active image changes
    useEffect(() => {
        setMainImageLoaded(false);
    }, [activeImage]);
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


    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR', maximumFractionDigits: 0,
        }).format(value);

    const discountPercent =
        currentMrp && currentSellingPrice && currentMrp > currentSellingPrice
            ? Math.round(((currentMrp - currentSellingPrice) / currentMrp) * 100)
            : 0;
    const savedAmount = currentMrp - currentSellingPrice;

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
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <nav className="flex items-center flex-nowrap overflow-x-auto whitespace-nowrap hide-scrollbar gap-2 text-xs font-medium text-slate-400 pb-1">
                    <Link href={route('home')} className="hover:text-primary transition-colors shrink-0">Home</Link>
                    {categoryPath && categoryPath.length > 0 ? (
                        categoryPath.map((cat) => (
                            <React.Fragment key={cat.id}>
                                <span className="text-slate-300 select-none shrink-0">/</span>
                                <Link
                                    href={route('books.index', { category: cat.slug })}
                                    className="hover:text-primary transition-colors capitalize shrink-0"
                                >
                                    {cat.name}
                                </Link>
                            </React.Fragment>
                        ))
                    ) : (
                        <>
                            {parentCategory && (
                                <>
                                    <span className="text-slate-300 select-none shrink-0">/</span>
                                    <Link href={route('books.index', { category: parentCategory.slug })} className="hover:text-primary transition-colors shrink-0">{parentCategory.name}</Link>
                                </>
                            )}
                            {categoryName && (
                                <>
                                    <span className="text-slate-300 select-none shrink-0">/</span>
                                    <Link href={route('books.index', { search: categoryName })} className="hover:text-primary transition-colors shrink-0">{categoryName}</Link>
                                </>
                            )}
                        </>
                    )}
                    <span className="text-slate-300 select-none shrink-0">/</span>
                    <span className="text-slate-800 font-semibold first-letter:uppercase shrink-0">{title}</span>
                </nav>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10">

                    {/* LEFT — Gallery */}
                    <div className="md:col-span-5 md:sticky md:top-8 md:self-start">
                        <div className="relative group rounded-lg bg-white p-4 sm:p-6 border border-border overflow-hidden">
                            {discountPercent > 0 && (
                                <div className="absolute top-4 left-4 sm:top-5 sm:left-5 z-10">
                                    <DiscountBadge
                                        mrp={mrp}
                                        sellingPrice={selling_price}
                                        showIcon={true}
                                        className="px-3 py-1.5 rounded-md text-xs"
                                    />
                                </div>
                            )}

                            <div className="absolute top-4 right-4 sm:top-5 sm:right-5 z-10 flex flex-col gap-2">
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

                            <div className="aspect-[3/4] w-full relative overflow-hidden rounded-lg">
                                {activeImage ? (
                                    <>
                                        {/* Skeleton while image loads */}
                                        {!mainImageLoaded && (
                                            <div className="absolute inset-0 animate-pulse bg-slate-100 flex items-center justify-center">
                                                <BookOpen className="h-12 w-12 text-slate-200 stroke-[1.5]" />
                                            </div>
                                        )}
                                        {startMainImage && (
                                            <img
                                                src={activeImage}
                                                alt={title}
                                                onLoad={() => setMainImageLoaded(true)}
                                                className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${mainImageLoaded ? 'opacity-100' : 'opacity-0'}`}
                                            />
                                        )}
                                    </>
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 text-slate-400">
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

                    <div className="md:col-span-7 space-y-6">
                        {/* Title block */}
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                {categoryName && (
                                    <span className="text-[10px] font-black text-indigo-600 tracking-wider uppercase">
                                        {categoryName}
                                    </span>
                                )}
                            </div>

                            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight tracking-tight font-serif first-letter:uppercase">
                                {title}
                            </h1>

                            <div className="mt-3 flex items-center gap-4 text-xs font-medium text-slate-500 flex-wrap">
                                <p>
                                    By <span className="text-indigo-600 font-bold capitalize">{authorName}</span>
                                </p>
                                <span className="text-slate-300">|</span>
                                <div className="flex items-center gap-1.5">
                                    <div className="flex items-center">
                                        {[1, 2, 3, 4, 5].map(i => {
                                            const ratingValue = i;
                                            const avg = reviews.length > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length : 5;
                                            return (
                                                <Star 
                                                    key={i} 
                                                    className={`h-3.5 w-3.5 ${ratingValue <= Math.round(avg) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} 
                                                />
                                            );
                                        })}
                                    </div>
                                    <span className="text-slate-400 font-bold text-[11px]">
                                        {reviews.length > 0 ? (
                                            `(${(reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)} / ${reviews.length} ${reviews.length === 1 ? 'Review' : 'Reviews'})`
                                        ) : (
                                            '(No Reviews Yet)'
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>                        
                        
                        {/* Format Selection (Variants) */}
                        {activeVariants.length > 0 && (
                            <div className="space-y-3">
                                <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">Select Book Format</h3>
                                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
                                    {activeVariants.map((v) => {
                                        const isSelected = selectedVariant?.id === v.id;
                                        return (
                                            <button
                                                key={v.id}
                                                type="button"
                                                onClick={() => setSelectedVariant(v)}
                                                className={`w-full sm:w-auto inline-flex flex-col items-start gap-1 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                                                    isSelected
                                                        ? 'bg-white border-primary shadow-xs ring-2 ring-primary/10'
                                                        : 'bg-white border-slate-200 hover:border-slate-350'
                                                }`}
                                            >
                                                <span className={`text-xs font-black capitalize ${isSelected ? 'text-primary' : 'text-slate-800'}`}>
                                                    {v.format === 'ebook' ? 'E-Book (Digital)' : v.format === 'audiobook' ? 'Audiobook (Digital)' : v.format}
                                                </span>
                                                <span className="text-[11px] text-slate-500 font-bold">
                                                    {formatCurrency(v.selling_price)}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Price Area Card */}
                        <div className="border border-slate-200 bg-slate-50/50 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <div className="flex items-baseline gap-2.5">
                                    <span className="text-3xl font-black text-slate-900">
                                        {formatCurrency(currentSellingPrice)}
                                    </span>
                                    {currentMrp > currentSellingPrice && (
                                        <span className="text-xs text-slate-400 line-through">
                                            {formatCurrency(currentMrp)}
                                        </span>
                                    )}
                                    {currentMrp > currentSellingPrice && (
                                        <span className="text-xs font-bold text-orange-600">
                                            SAVE {formatCurrency(currentMrp - currentSellingPrice)}
                                        </span>
                                    )}
                                </div>
                                <p className="text-[10px] text-slate-400 font-semibold leading-none">
                                    {currentIsDigital ? 'Digital Format. Instant access after purchase.' : 'Inclusive of all taxes. Free shipping on orders above ₹499.'}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100/50 px-3 py-1.5 rounded-lg shrink-0">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[9px] font-black text-emerald-700 uppercase tracking-wider">
                                    {currentIsDigital ? 'Available Online' : `In Stock ${currentStock <= 5 ? `(${currentStock} Units)` : ''}`}
                                </span>
                            </div>
                        </div>

                        {/* Buttons Row */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
                            {currentStock > 0 || currentIsDigital ? (
                                <>
                                    <button
                                        onClick={handleAddToCart}
                                        className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition duration-200 cursor-pointer shadow-xs"
                                    >
                                        <ShoppingCart className="h-4 w-4 fill-white/10" />
                                        <span>{isInCart ? 'Go to Cart' : 'Add to Cart'}</span>
                                    </button>
                                    <button
                                        onClick={handleBuyNow}
                                        className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white border border-slate-900 text-slate-900 font-bold text-xs hover:bg-slate-50 transition duration-200 cursor-pointer"
                                    >
                                        <span>Buy Now</span>
                                    </button>
                                </>
                            ) : (
                                <button
                                    disabled
                                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-slate-100 text-slate-400 font-bold text-xs cursor-not-allowed"
                                >
                                    Out of Stock
                                </button>
                            )}
                        </div>

                        {/* Trust Badges */}
                        <div className="border-y border-slate-200/80 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                            {[
                                { icon: Truck, label: 'Express Delivery' },
                                { icon: ShieldCheck, label: '100% Genuine' },
                                { icon: RotateCcw, label: 'Easy Returns' },
                                { icon: CreditCard, label: 'Secure Payment' }
                            ].map((badge, idx) => (
                                <div key={idx} className="flex flex-row items-center justify-center gap-2 text-slate-500 bg-slate-50/50 sm:bg-transparent p-2 sm:p-0 rounded-lg border border-slate-100 sm:border-0">
                                    <badge.icon className="h-4 w-4 text-indigo-600 shrink-0" />
                                    <span className="text-[10px] font-bold text-slate-600 tracking-tight leading-none text-left">{badge.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Description Tabs */}
                        <div className="space-y-4">
                            <div className="border-b border-slate-200 flex gap-6 text-xs font-semibold overflow-x-auto whitespace-nowrap hide-scrollbar">
                                {['Product Description', 'Specifications', 'Reviews'].map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`pb-3 relative transition-all font-bold cursor-pointer focus:outline-none shrink-0 ${
                                            activeTab === tab ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                    >
                                        {tab}
                                        {activeTab === tab && (
                                            <span className="absolute bottom-0 inset-x-0 h-0.5 bg-indigo-600" />
                                        )}
                                    </button>
                                ))}
                            </div>

                            <div className="text-xs text-slate-600 leading-relaxed min-h-[70px]">
                                {activeTab === 'Product Description' && (
                                    <p>{description || 'No description available for this book.'}</p>
                                )}
                                {activeTab === 'Specifications' && (
                                    <div className="space-y-1.5 font-medium">
                                        <p><span className="font-bold text-slate-400">Publisher:</span> {publisher || 'N/A'}</p>
                                        <p><span className="font-bold text-slate-400">Pages:</span> {currentPages || 'N/A'}</p>
                                        <p><span className="font-bold text-slate-400">ISBN-13:</span> {currentIsbn13 || 'N/A'}</p>
                                        <p><span className="font-bold text-slate-400">Language:</span> {language || 'English'}</p>
                                    </div>
                                )}
                                {activeTab === 'Reviews' && (
                                    <div className="space-y-6">
                                        {/* Summary section */}
                                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                                            <div>
                                                <h4 className="text-sm font-bold text-slate-800">Customer Ratings & Reviews</h4>
                                                {reviews.length > 0 ? (
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <div className="flex items-center text-amber-500">
                                                            {Array.from({ length: 5 }).map((_, i) => {
                                                                const ratingValue = i + 1;
                                                                const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
                                                                return (
                                                                    <Star
                                                                        key={i}
                                                                        className={`h-4 w-4 ${ratingValue <= Math.round(avg) ? 'fill-amber-500 text-amber-500' : 'text-slate-300'}`}
                                                                    />
                                                                );
                                                            })}
                                                        </div>
                                                        <span className="text-sm font-bold text-slate-800">
                                                            {(reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)} / 5.0
                                                        </span>
                                                        <span className="text-slate-400 text-[11px] font-semibold">
                                                            ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <p className="text-slate-450 text-[11px] font-semibold mt-1">No reviews yet for this book.</p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Form to submit review */}
                                        {canReview && (
                                            <form onSubmit={handleReviewSubmit} className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 sm:p-5 space-y-4">
                                                <h5 className="text-xs font-bold text-slate-800 font-serif">Write a Customer Review</h5>
                                                
                                                {/* Star rating picker */}
                                                <div className="space-y-1">
                                                    <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Your Rating *</label>
                                                    <div className="flex items-center gap-1.5">
                                                        {Array.from({ length: 5 }).map((_, i) => {
                                                            const ratingValue = i + 1;
                                                            return (
                                                                <button
                                                                    type="button"
                                                                    key={i}
                                                                    onClick={() => reviewForm.setData('rating', ratingValue)}
                                                                    className="text-amber-400 hover:scale-110 transition cursor-pointer"
                                                                >
                                                                    <Star
                                                                        className={`h-5 w-5 ${ratingValue <= reviewForm.data.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                                                    />
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                {/* Review Comment */}
                                                <div className="space-y-1">
                                                    <label htmlFor="review-comment" className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Review Comment</label>
                                                    <textarea
                                                        id="review-comment"
                                                        value={reviewForm.data.comment}
                                                        onChange={e => reviewForm.setData('comment', e.target.value)}
                                                        placeholder="Share your thoughts about the book..."
                                                        rows="3"
                                                        className="w-full rounded-lg border border-slate-200 focus:border-indigo-500 bg-white p-2.5 text-xs text-slate-700 placeholder-slate-400 transition focus:outline-none"
                                                    />
                                                    {reviewForm.errors.comment && (
                                                        <span className="text-xs text-rose-500">{reviewForm.errors.comment}</span>
                                                    )}
                                                </div>

                                                <button
                                                    type="submit"
                                                    disabled={reviewForm.processing}
                                                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition duration-200 cursor-pointer shadow-xs"
                                                >
                                                    Submit Review
                                                </button>
                                            </form>
                                        )}

                                        {/* Reviews list */}
                                        {reviews.length > 0 && (
                                            <div className="space-y-4 divide-y divide-slate-100">
                                                {reviews.map((review) => {
                                                    const initials = review.user.name
                                                        ? review.user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
                                                        : 'CU';
                                                    return (
                                                        <div key={review.id} className="pt-4 first:pt-0 space-y-2">
                                                            <div className="flex items-center justify-between">
                                                                <div className="flex items-center gap-2.5">
                                                                    {review.user.profile_image ? (
                                                                        <img
                                                                            src={review.user.profile_image}
                                                                            alt={review.user.name}
                                                                            className="h-8 w-8 rounded-full object-cover border border-slate-100 bg-white"
                                                                        />
                                                                    ) : (
                                                                        <div className="h-8 w-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-[10px]">
                                                                            {initials}
                                                                        </div>
                                                                    )}
                                                                    <div>
                                                                        <p className="text-xs font-bold text-slate-800 capitalize">{review.user.name}</p>
                                                                        <p className="text-[9px] font-semibold text-slate-400">
                                                                            {new Date(review.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                
                                                                <div className="flex items-center text-amber-500">
                                                                    {Array.from({ length: 5 }).map((_, i) => (
                                                                        <Star
                                                                            key={i}
                                                                            className={`h-3 w-3 ${i < review.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-200'}`}
                                                                        />
                                                                    ))}
                                                                </div>
                                                            </div>
                                                            
                                                            {review.comment && (
                                                                <p className="text-slate-600 text-xs font-medium pl-1 leading-relaxed whitespace-pre-line">
                                                                    {review.comment}
                                                                </p>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Two Column details section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-slate-200/60 mt-8">
                            {/* Left Column: Book Details + Author Info */}
                            <div className="space-y-6">
                                {/* Book Details Card */}
                                <div className="border border-slate-200 bg-white rounded-xl p-4 sm:p-5 shadow-2xs">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Book Details</h3>
                                    <div className="space-y-3 text-xs text-slate-600">
                                        {[
                                            ['Format/Edition', selectedVariant ? (selectedVariant.format === 'ebook' ? 'E-Book' : selectedVariant.format.charAt(0).toUpperCase() + selectedVariant.format.slice(1)) : (edition ? formatEdition(edition) : 'Paperback')],
                                            ['Condition', condition ? condition.charAt(0).toUpperCase() + condition.slice(1) : 'N/A'],
                                            ['Pages', currentPages ? `${currentPages} pages` : 'N/A'],
                                            ['Publisher', publisher || 'N/A'],
                                            ['Publication Year', publication_year || 'N/A'],
                                            ['Language', language || 'English'],
                                            ['ISBN-10', currentIsbn10 || 'N/A'],
                                            ['ISBN-13', currentIsbn13 || 'N/A'],
                                            ['Weight', currentIsDigital ? 'N/A (Digital)' : (currentWeight ? `${currentWeight} g` : 'N/A')],
                                            ['Dimensions', currentIsDigital ? 'N/A (Digital)' : ((currentLength || currentBreadth || currentHeight) ? `${currentLength || 0} × ${currentBreadth || 0} × ${currentHeight || 0} cm` : 'N/A')]
                                        ].map(([k, v]) => (
                                            <div key={k} className="flex justify-between border-b border-slate-100 pb-2">
                                                <span className="font-bold text-slate-400">{k}</span>
                                                <span className="font-bold text-slate-800 truncate max-w-[150px] sm:max-w-[200px] md:max-w-xs">{v}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Author Card */}
                                <div className="border border-slate-200 bg-white rounded-xl p-5 shadow-2xs flex gap-4">
                                     <img
                                         src={authorPhoto}
                                         alt={authorName}
                                         className="h-14 w-14 rounded-full object-cover border border-slate-200 shrink-0"
                                     />
                                    <div className="space-y-1">
                                        <span className="text-[8px] uppercase tracking-widest font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                                            Featured Author
                                        </span>
                                        <h4 className="text-xs font-bold text-slate-900">{authorName}</h4>
                                        <p className="text-[10px] text-slate-400 leading-normal font-semibold">
                                            {authorAbout}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Limited Edition Promo + Available Offers */}
                            <div className="space-y-6">
                                {/* Limited Collector's Edition Promo */}
                                <div className="bg-[#0c142c] border border-slate-950 rounded-xl p-6 text-white space-y-4 shadow-xs relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-indigo-600/15 blur-2xl -mr-10 -mt-10" />
                                    <div className="space-y-1 relative z-10">
                                        <span className="text-[8px] tracking-widest font-black uppercase text-amber-400">Collector Choice</span>
                                        <h3 className="text-base font-bold font-serif leading-tight">Limited Collector's Edition</h3>
                                        <p className="text-[10px] text-slate-300 leading-relaxed font-semibold">
                                            This exclusive hardcover features archival covers, gilded pages, and custom illustrations by renowned artists.
                                        </p>
                                    </div>
                                    <button className="relative z-10 w-full bg-white hover:bg-slate-100 text-slate-900 py-2 rounded-lg text-xs font-bold transition duration-200 cursor-pointer shadow-xs">
                                        Learn More
                                    </button>
                                </div>

                                {/* Available Offers Card */}
                                <div className="border border-indigo-100 bg-indigo-50/20 rounded-xl p-5 space-y-4">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Available Offers</h3>
                                    <div className="space-y-3 text-xs font-semibold text-slate-600">
                                        {[
                                            '10% Off on HDFC Credit Cards',
                                            'Buy 2 Get 1 Free on Penguin Classics'
                                        ].map((offer, idx) => (
                                            <div key={idx} className="flex gap-2 items-start">
                                                <span className="text-indigo-600 text-xs shrink-0">🏷️</span>
                                                <p className="leading-tight">{offer}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Seller Card */}
                                {seller && (
                                    <div className="border border-slate-200 bg-white rounded-xl p-5 shadow-2xs space-y-4">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Seller Information</h3>
                                        <div className="flex gap-4">
                                            {seller.profile_image ? (
                                                <img
                                                    src={`/storage/${seller.profile_image}`}
                                                    alt={seller.seller?.shop_name || seller.name}
                                                    className="h-12 w-12 rounded-lg object-cover border border-slate-200 shrink-0"
                                                />
                                            ) : (
                                                <div className="h-12 w-12 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-sm text-indigo-700 shrink-0">
                                                    {seller.seller?.shop_name ? seller.seller.shop_name.slice(0, 2).toUpperCase() : 'SL'}
                                                </div>
                                            )}
                                            <div className="space-y-1 min-w-0 flex-1">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <h4 className="text-xs font-extrabold text-slate-900 truncate">
                                                        {seller.seller?.shop_name || 'Private Seller'}
                                                    </h4>
                                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                        <Store className="h-2.5 w-2.5" />
                                                        VERIFIED SELLER
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                                                    <MapPin className="h-3 w-3 text-indigo-600" />
                                                    {seller.seller?.city && seller.seller?.state 
                                                        ? `${seller.seller.city}, ${seller.seller.state} (${seller.seller.pincode})` 
                                                        : 'Unknown Location'}
                                                </p>
                                                <div className="text-[10px] text-slate-500 font-semibold space-y-0.5 pt-1.5 border-t border-slate-100 mt-1.5">
                                                    {seller.mobile && (
                                                        <p className="flex items-center gap-1">
                                                            <Phone className="h-3 w-3 text-slate-400" /> {seller.mobile}
                                                        </p>
                                                    )}
                                                    {seller.email && (
                                                        <p className="flex items-center gap-1">
                                                            <Mail className="h-3 w-3 text-slate-400" /> {seller.email}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                        </div>
                    </div>
                </div>

            {/* FREQUENTLY BOUGHT TOGETHER COMBO SECTION */}
            {comboPartners.length > 0 && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-2xs">
                        <div className="mb-6">
                            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight font-serif flex items-center gap-2">
                                <Tag className="h-5 w-5 text-indigo-600" />
                                Frequently Bought Together
                            </h2>
                            <p className="text-xs text-slate-400 mt-0.5">
                                Get a <span className="font-extrabold text-indigo-600">{comboDiscountPercent}% bundle discount</span> when you purchase these books together.
                            </p>
                        </div>

                        <div className="flex flex-col lg:flex-row items-stretch gap-6 lg:gap-8">
                            {/* Books inside the bundle */}
                            <div className="flex-1 flex flex-row overflow-x-auto lg:overflow-visible gap-3 sm:gap-4 lg:gap-6 py-2 pb-4 lg:pb-0 justify-start lg:justify-center items-center w-full hide-scrollbar">
                                {allComboBooks.map((book, idx) => {
                                    const isMain = book.id === id;
                                    const resolvedImages = book.images?.length > 0
                                        ? book.images
                                        : (book.image_path ? [{ image_path: book.image_path, is_cover: true }] : []);
                                    const cover = resolvedImages.find(img => img.is_cover) || resolvedImages[0];
                                    const activeImg = getImageUrl(cover);

                                    return (
                                        <React.Fragment key={book.id}>
                                            {idx > 0 && (
                                                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-slate-100 border border-slate-200 shadow-3xs shrink-0 select-none">
                                                    <Plus className="h-4 w-4 text-slate-400" />
                                                </div>
                                            )}
                                            <div 
                                                className="w-[140px] sm:w-[160px] shrink-0 flex flex-col p-4 rounded-xl border border-indigo-100 bg-indigo-50/10 relative select-none cursor-default"
                                            >

                                                {/* Cover */}
                                                <div className="h-28 w-20 mx-auto bg-slate-50 rounded border border-slate-100 flex items-center justify-center overflow-hidden p-1 shadow-3xs">
                                                    {activeImg ? (
                                                        <img src={activeImg} alt={book.title} className="max-h-full max-w-full object-contain" />
                                                    ) : (
                                                        <BookOpen className="h-8 w-8 text-slate-300" />
                                                    )}
                                                </div>

                                                {/* Info */}
                                                <div className="mt-3 text-center space-y-1">
                                                    <h4 className="text-xs font-bold text-slate-800 line-clamp-1 capitalize">
                                                        {book.title}
                                                    </h4>
                                                    <p className="text-[10px] text-slate-400 font-semibold line-clamp-1 capitalize">
                                                        {typeof book.author === 'object' ? book.author?.name : book.author}
                                                    </p>
                                                    <div className="flex items-center justify-center gap-1.5 pt-1">
                                                        <span className="text-xs font-black text-slate-900">
                                                            {formatCurrency(book.selling_price)}
                                                        </span>
                                                        {book.mrp > book.selling_price && (
                                                            <span className="text-[10px] text-slate-400 line-through">
                                                                {formatCurrency(book.mrp)}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </React.Fragment>
                                    );
                                })}
                            </div>

                            {/* Summary Block */}
                            <div className="w-full lg:w-[280px] bg-slate-50 border border-slate-200/80 rounded-xl p-5 sm:p-6 flex flex-col justify-between shadow-3xs shrink-0">
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-200/80">
                                        Combo Summary
                                    </h3>
                                    <div className="space-y-2 text-xs font-semibold text-slate-600">
                                        <div className="flex justify-between">
                                            <span>Total Books:</span>
                                            <span className="font-extrabold text-slate-800">{selectedComboBooks.length}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Subtotal Price:</span>
                                            <span className="font-bold text-slate-800">{formatCurrency(totalSellingPrice)}</span>
                                        </div>
                                        {selectedComboBooks.length > 1 && (
                                            <>
                                                <div className="flex justify-between text-indigo-600">
                                                    <span>Combo Discount ({comboDiscountPercent}%):</span>
                                                    <span>-{formatCurrency(comboDiscountAmount)}</span>
                                                </div>
                                                <div className="flex justify-between text-emerald-600 bg-emerald-50 border border-emerald-100/50 p-2 rounded-lg mt-1">
                                                    <span>Total Savings:</span>
                                                    <span className="font-extrabold">{formatCurrency(totalSavings)}</span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-3 mt-6">
                                    <div className="text-center sm:text-left">
                                        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Final Combo Price</p>
                                        <h3 className="text-2xl font-black text-slate-900 mt-0.5">{formatCurrency(finalComboPrice)}</h3>
                                    </div>
                                    <button
                                        onClick={handleBuyCombo}
                                        disabled={selectedComboIds.length === 0}
                                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 font-bold text-xs transition duration-200 cursor-pointer disabled:cursor-not-allowed shadow-xs"
                                    >
                                        <Zap className="h-4 w-4 fill-white/10" />
                                        <span>Buy Combo Bundle</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ───── RELATED BOOKS CAROUSEL ───── */}
            <BookCarousel
                books={relatedBooks}
                title="You May Also Like"
                subtitle="More books in the same category"
                viewAllLink={
                    b.category?.slug 
                        ? route('books.index', { category: b.category.slug }) 
                        : (categoryPath && categoryPath.length > 0 
                            ? route('books.index', { category: categoryPath[categoryPath.length - 1].slug }) 
                            : route('books.index'))
                }
                containerMaxWidth="max-w-7xl"
                className="pb-8"
            />
        </div>
    );
}
