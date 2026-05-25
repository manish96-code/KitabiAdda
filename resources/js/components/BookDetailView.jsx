import React, { useState } from "react";
import { Head, Link } from "@inertiajs/react";
import {
    ArrowLeft,
    Edit3,
    BookOpen,
    Info,
    Calendar,
    Hash,
    Globe,
    Award,
    Truck,
    Ruler,
    Scale,
    FileText,
    CheckCircle2,
    Layers,
    Store,
} from "lucide-react";

export default function BookDetailView({
    book,
    backUrl,
    backLabel = "Back to List",
    editUrl = null,
    showSellerInfo = false,
    theme = "seller",
}) {
    const images = book.images || [];
    const getImageUrl = (img) => {
        if (!img) return null;
        return img.image_path.startsWith('http') ? img.image_path : `/storage/${img.image_path}`;
    };

    const coverImage = images.find((img) => img.is_cover) || images[0];
    const [activeImage, setActiveImage] = useState(
        coverImage ? getImageUrl(coverImage) : null,
    );

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(value);
    };

    const getStatusBadge = (status) => {
        const styles = {
            active: "bg-emerald-50 text-emerald-700 border border-emerald-200/50 shadow-sm shadow-emerald-500/5",
            inactive: "bg-slate-100 text-slate-500 border border-slate-200/50",
            draft: "bg-amber-50 text-amber-700 border border-amber-200/50 shadow-sm shadow-amber-500/5",
        };
        const labels = {
            active: "Active / Published",
            inactive: "Inactive / Hidden",
            draft: "Draft Listing",
        };
        return (
            <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${styles[status] || styles.draft}`}
            >
                <span
                    className={`h-1.5 w-1.5 rounded-full ${status === "active" ? "bg-emerald-500" : status === "inactive" ? "bg-slate-400" : "bg-amber-500"}`}
                />
                {labels[status] || status}
            </span>
        );
    };

    const discountPercent =
        book.mrp && book.selling_price && book.mrp > book.selling_price
            ? Math.round(((book.mrp - book.selling_price) / book.mrp) * 100)
            : 0;

    return (
        <div className="space-y-6 animate-fade-in max-w-7xl mx-auto pb-12">
            <Head title={`${book.title} - Book Details`} />

            {/* ─── BREADCRUMB / ACTION LINKS ─── */}
            <div className="flex items-center justify-between">
                <Link
                    href={backUrl}
                    className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition-all duration-200 group hover:text-primary"
                >
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    <span>{backLabel}</span>
                </Link>

                {editUrl && (
                    <Link
                        href={editUrl}
                        className="inline-flex h-9 px-4 items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-white shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                    >
                        <Edit3 className="h-4 w-4" />
                        <span>Edit Book Details</span>
                    </Link>
                )}
            </div>

            {/* ─── MAIN HEADER CARD ─── */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                            {getStatusBadge(book.status)}
                            {book.category?.name && (
                                <span className="inline-flex px-3 py-1 rounded-full bg-slate-100 text-xs font-bold text-slate-600 border border-slate-200/40">
                                    {book.category.name}
                                </span>
                            )}
                            <span className="inline-flex px-3 py-1 rounded-full bg-slate-100 text-xs font-bold text-slate-600 border border-slate-200/40 capitalize">
                                Condition: {book.condition}
                            </span>
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight leading-tight">
                            {book.title}
                        </h1>
                        <p className="text-base text-slate-400 font-medium">
                            by{" "}
                            <span className="text-slate-700 font-semibold">
                                {book.author}
                            </span>
                        </p>
                    </div>

                    {/* Stock quick indicator */}
                    <div className="bg-slate-50 border border-slate-100/80 rounded-2xl p-4 min-w-[160px] text-center md:text-right md:self-stretch flex flex-col justify-center">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                            Available Inventory
                        </span>
                        <span
                            className={`text-3xl font-extrabold block mt-0.5 ${book.stock > 5 ? "text-slate-800" : book.stock > 0 ? "text-amber-600" : "text-rose-500"}`}
                        >
                            {book.stock}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold mt-0.5">
                            {book.stock > 0 ? "In Stock" : "Out of Stock"}
                        </span>
                    </div>
                </div>
            </div>

            {/* ─── GRID LAYOUT ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* ─── LEFT COLUMN: IMAGES & SELLER ─── */}
                <div className="lg:col-span-5 space-y-4">
                    <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex flex-col items-center justify-center min-h-[380px] sm:min-h-[460px]">
                        {activeImage ? (
                            <img
                                src={activeImage}
                                alt={book.title}
                                className="max-h-[320px] sm:max-h-[400px] w-auto object-contain rounded-lg shadow-sm hover:scale-[1.02] transition-transform duration-300"
                            />
                        ) : (
                            <div className="text-center p-8 space-y-2">
                                <BookOpen className="h-16 w-16 text-slate-200 mx-auto" />
                                <p className="text-sm font-semibold text-slate-400">
                                    No images available for this book.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Image Gallery Thumbnails */}
                    {images.length > 1 && (
                        <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-sm">
                            <div className="flex flex-wrap gap-2 justify-center">
                                {images.map((img) => {
                                    const imgUrl = getImageUrl(img);
                                    const isActive = activeImage === imgUrl;
                                    return (
                                        <button
                                            key={img.id}
                                            onClick={() =>
                                                setActiveImage(imgUrl)
                                            }
                                            className={`relative h-16 w-16 rounded-lg overflow-hidden border-2 transition-all duration-200 cursor-pointer ${isActive
                                                    ? `border-primary shadow-md scale-95`
                                                    : "border-slate-100 hover:border-slate-300"
                                                }`}
                                        >
                                            <img
                                                src={imgUrl}
                                                alt="Book Image"
                                                className="h-full w-full object-cover"
                                            />
                                            {img.is_cover && (
                                                <span className="absolute bottom-0 inset-x-0 bg-primary text-[8px] text-white font-bold text-center py-0.5 uppercase tracking-wider leading-none">
                                                    Cover
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* SELLER INFORMATION (Optional) */}
                    {showSellerInfo && (
                        <div className="bg-gradient-to-br from-white bg-primary/5 rounded-2xl border border-primary/20 p-6 shadow-sm relative overflow-hidden mt-6">
                            <div className="absolute top-0 right-0 p-4 opacity-5">
                                <Store className="h-24 w-24" />
                            </div>
                            <h3 className="text-xs font-bold text-primary opacity-80 uppercase tracking-widest mb-4 flex items-center gap-1.5 relative z-10">
                                <Store className="h-4 w-4" />
                                Seller Information
                            </h3>
                            <div className="relative z-10 flex items-start gap-4">
                                <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg shadow-md">
                                    {book.seller?.name
                                        ? book.seller.name
                                            .substring(0, 2)
                                            .toUpperCase()
                                        : "S"}
                                </div>
                                <div>
                                    <h5 className="text-base font-bold text-slate-800">
                                        {book.seller?.name || "Unknown Seller"}
                                    </h5>
                                    <p className="text-sm font-medium text-slate-500 mt-0.5">
                                        {book.seller?.email ||
                                            "No email available"}
                                    </p>
                                    {book.seller?.mobile && (
                                        <p className="text-xs font-semibold text-slate-500 mt-1.5 flex items-center gap-1.5">
                                            <span className="px-2 py-0.5 rounded bg-white border border-slate-200">
                                                Phone
                                            </span>{" "}
                                            {book.seller.mobile}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ─── RIGHT COLUMN: DETAILS & SPECS ─── */}
                <div className="lg:col-span-7 space-y-6">
                    {/* PRICING CARD */}
                    <div className="bg-gradient-to-br from-white to-slate-50/50 rounded-2xl border border-slate-100 p-6 shadow-sm">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                            Pricing Details
                        </h3>
                        <div className="flex flex-wrap items-baseline gap-4">
                            <span className="text-3xl sm:text-4xl font-extrabold text-slate-800">
                                {formatCurrency(book.selling_price)}
                            </span>
                            {book.mrp > book.selling_price && (
                                <>
                                    <span className="text-lg text-slate-400 line-through font-semibold">
                                        {formatCurrency(book.mrp)}
                                    </span>
                                    <span className="inline-flex px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold border border-rose-100/50">
                                        {discountPercent}% OFF
                                    </span>
                                </>
                            )}
                        </div>
                        {book.mrp > book.selling_price && (
                            <p className="text-[11px] text-slate-400 font-semibold mt-2.5 flex items-center gap-1.5">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                {theme === "seller"
                                    ? "You are offering a discount of"
                                    : "The seller is offering a discount of"}{" "}
                                {formatCurrency(book.mrp - book.selling_price)}{" "}
                                on this book.
                            </p>
                        )}
                    </div>

                    {/* BOOK INFORMATION SPECIFICATIONS CARD */}
                    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6">
                        <div>
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                                <Info className="h-4 w-4 text-primary" />
                                Book Information
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-xl border border-slate-100/40">
                                    <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shadow-sm">
                                        <Award className="h-4 w-4 text-primary opacity-80" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                                            Publisher
                                        </span>
                                        <span className="text-xs font-semibold text-slate-700">
                                            {book.publisher || "—"}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-xl border border-slate-100/40">
                                    <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shadow-sm">
                                        <Layers className="h-4 w-4 text-primary opacity-80" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                                            Edition
                                        </span>
                                        <span className="text-xs font-semibold text-slate-700">
                                            {book.edition || "—"}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-xl border border-slate-100/40">
                                    <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shadow-sm">
                                        <Calendar className="h-4 w-4 text-primary opacity-80" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                                            Publication Year
                                        </span>
                                        <span className="text-xs font-semibold text-slate-700">
                                            {book.publication_year || "—"}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-xl border border-slate-100/40">
                                    <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shadow-sm">
                                        <Globe className="h-4 w-4 text-primary opacity-80" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                                            Language
                                        </span>
                                        <span className="text-xs font-semibold text-slate-700 capitalize">
                                            {book.language || "English"}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-xl border border-slate-100/40">
                                    <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shadow-sm">
                                        <BookOpen className="h-4 w-4 text-primary opacity-80" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                                            Pages
                                        </span>
                                        <span className="text-xs font-semibold text-slate-700">
                                            {book.pages
                                                ? `${book.pages} pages`
                                                : "—"}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-xl border border-slate-100/40">
                                    <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shadow-sm">
                                        <Hash className="h-4 w-4 text-primary opacity-80" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                                            ISBN 10 / ISBN 13
                                        </span>
                                        <span className="text-xs font-semibold text-slate-700">
                                            {book.isbn_10 || book.isbn_13 ? (
                                                <div className="space-y-0.5">
                                                    {book.isbn_10 && (
                                                        <span className="block">
                                                            ISBN-10:{" "}
                                                            {book.isbn_10}
                                                        </span>
                                                    )}
                                                    {book.isbn_13 && (
                                                        <span className="block">
                                                            ISBN-13:{" "}
                                                            {book.isbn_13}
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                "—"
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* PHYSICAL SPECIFICATIONS */}
                        <div className="border-t border-slate-100 pt-6">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                                <Truck className="h-4 w-4 text-primary" />
                                Shipping & Physical Specs
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-xl border border-slate-100/40">
                                    <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shadow-sm">
                                        <Scale className="h-4 w-4 text-primary opacity-80" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                                            Weight
                                        </span>
                                        <span className="text-xs font-semibold text-slate-700">
                                            {book.weight
                                                ? `${book.weight} g`
                                                : "—"}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-xl border border-slate-100/40">
                                    <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 shadow-sm">
                                        <Ruler className="h-4 w-4 text-primary opacity-80" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                                            Dimensions (L × B × H)
                                        </span>
                                        <span className="text-xs font-semibold text-slate-700">
                                            {book.length ||
                                                book.breadth ||
                                                book.height
                                                ? `${book.length || 0} × ${book.breadth || 0} × ${book.height || 0} cm`
                                                : "—"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* DESCRIPTION SECTION */}
                        {book.description && (
                            <div className="border-t border-slate-100 pt-6">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                    <FileText className="h-4 w-4 text-primary" />
                                    Description / Seller Notes
                                </h3>
                                <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100 whitespace-pre-line">
                                    {book.description}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
