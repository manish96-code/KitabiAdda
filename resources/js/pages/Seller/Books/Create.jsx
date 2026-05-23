import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import { 
    Plus, 
    BookOpen, 
    ArrowLeft, 
    Upload, 
    X, 
    Image as ImageIcon,
    Tag, 
    Coins, 
    Package, 
    FileText,
    CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Create({ categories = [] }) {
    const [imagePreviews, setImagePreviews] = useState([]);
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        author: '',
        category_id: '',
        mrp: '',
        selling_price: '',
        stock: 5,
        description: '',
        images: [],
    });

    // --- Dynamic image selection and local object URL previews ---
    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        // Limit to max 5 images
        if (data.images.length + files.length > 5) {
            toast.error('You can upload a maximum of 5 images per book.');
            return;
        }

        const validFiles = [];
        const newPreviews = [];

        files.forEach(file => {
            // Check size (2MB)
            if (file.size > 2 * 1024 * 1024) {
                toast.error(`"${file.name}" is too large. Max size is 2MB.`);
                return;
            }
            // Check type
            if (!file.type.startsWith('image/')) {
                toast.error(`"${file.name}" is not a valid image file.`);
                return;
            }
            
            validFiles.push(file);
            newPreviews.push(URL.createObjectURL(file));
        });

        const updatedImages = [...data.images, ...validFiles];
        setData('images', updatedImages);
        setImagePreviews([...imagePreviews, ...newPreviews]);
    };

    // --- Remove selected image ---
    const removeImage = (index) => {
        // Revoke URL to prevent memory leaks
        URL.revokeObjectURL(imagePreviews[index]);

        const updatedImages = data.images.filter((_, i) => i !== index);
        const updatedPreviews = imagePreviews.filter((_, i) => i !== index);

        setData('images', updatedImages);
        setImagePreviews(updatedPreviews);
    };

    // --- Dynamic discount rate calculation ---
    const calculateDiscount = () => {
        const mrpNum = parseFloat(data.mrp);
        const sellNum = parseFloat(data.selling_price);
        if (mrpNum > 0 && sellNum > 0 && sellNum <= mrpNum) {
            const disc = ((mrpNum - sellNum) / mrpNum) * 100;
            return Math.round(disc);
        }
        return 0;
    };

    const discountPercentage = calculateDiscount();

    // --- Handle form submit ---
    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (data.images.length === 0) {
            toast.error('Please upload at least one book cover image.');
            return;
        }

        post(route('seller.books.store'), {
            forceFormData: true,
            onSuccess: () => {
                toast.success('Book listed successfully!');
            },
            onError: () => {
                toast.error('Could not create book listing. Please check the errors.');
            }
        });
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <Head title="List a New Book - KitabiAdda" />

            {/* ─── HEADER ROW & BACK BUTTON ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                    <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-primary" />
                        List a New Book
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                        Add a new physical book to the digital bookstore catalog and manage your inventory.
                    </p>
                </div>
                <Link
                    href={route('seller.dashboard')}
                    className="inline-flex h-9 px-3 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors shadow-xs"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Dashboard</span>
                </Link>
            </div>

            {/* ─── MAIN FORM GRID ─── */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* ── Left Column: Form Fields (2/3 cols) ── */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="space-y-5">
                        
                        {/* Title & Author Group */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5">
                            <div className="space-y-1.5">
                                <label htmlFor="title" className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Book Title
                                </label>
                                <input
                                    id="title"
                                    type="text"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="e.g. The Alchemist"
                                    className={`w-full rounded-lg border py-2 px-3 text-xs text-slate-700 placeholder-slate-400 transition-colors focus:border-primary focus:outline-none bg-white ${
                                        errors.title ? 'border-red-400 focus:border-red-500' : 'border-slate-200'
                                    }`}
                                />
                                {errors.title && <p className="text-[10px] text-red-500 font-semibold">{errors.title}</p>}
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="author" className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Author Name
                                </label>
                                <input
                                    id="author"
                                    type="text"
                                    value={data.author}
                                    onChange={(e) => setData('author', e.target.value)}
                                    placeholder="e.g. Paulo Coelho"
                                    className={`w-full rounded-lg border py-2 px-3 text-xs text-slate-700 placeholder-slate-400 transition-colors focus:border-primary focus:outline-none bg-white ${
                                        errors.author ? 'border-red-400 focus:border-red-500' : 'border-slate-200'
                                    }`}
                                />
                                {errors.author && <p className="text-[10px] text-red-500 font-semibold">{errors.author}</p>}
                            </div>
                        </div>

                        {/* Category Selector */}
                        <div className="space-y-1.5">
                            <label htmlFor="category" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                <Tag className="h-3.5 w-3.5 text-slate-400" />
                                Category
                            </label>
                            <select
                                id="category"
                                value={data.category_id}
                                onChange={(e) => setData('category_id', e.target.value)}
                                className={`w-full rounded-lg border py-2 px-3 text-xs text-slate-700 transition-colors focus:border-primary focus:outline-none bg-white ${
                                    errors.category_id ? 'border-red-400 focus:border-red-500' : 'border-slate-200'
                                }`}
                            >
                                <option value="">Select a book genre...</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.category_id && <p className="text-[10px] text-red-500 font-semibold">{errors.category_id}</p>}
                        </div>

                        {/* Pricing Group: MRP and Selling Price with discount percentage */}
                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-5 space-y-4">
                            <h3 className="text-xs font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                                <Coins className="h-4 w-4 text-primary" />
                                Bookstore Pricing (INR)
                            </h3>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label htmlFor="mrp" className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Maximum Retail Price (MRP)
                                    </label>
                                    <div className="relative">
                                        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 font-semibold text-xs">
                                            ₹
                                        </span>
                                        <input
                                            id="mrp"
                                            type="number"
                                            value={data.mrp}
                                            onChange={(e) => setData('mrp', e.target.value)}
                                            placeholder="500"
                                            min="1"
                                            className={`w-full rounded-lg border py-2 pr-3 pl-7 text-xs text-slate-700 placeholder-slate-400 transition-colors focus:border-primary focus:outline-none bg-white ${
                                                errors.mrp ? 'border-red-400 focus:border-red-500' : 'border-slate-200'
                                            }`}
                                        />
                                    </div>
                                    {errors.mrp && <p className="text-[10px] text-red-500 font-semibold">{errors.mrp}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="selling_price" className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Discounted Selling Price
                                    </label>
                                    <div className="relative">
                                        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 font-semibold text-xs">
                                            ₹
                                        </span>
                                        <input
                                            id="selling_price"
                                            type="number"
                                            value={data.selling_price}
                                            onChange={(e) => setData('selling_price', e.target.value)}
                                            placeholder="399"
                                            min="1"
                                            className={`w-full rounded-lg border py-2 pr-3 pl-7 text-xs text-slate-700 placeholder-slate-400 transition-colors focus:border-primary focus:outline-none bg-white ${
                                                errors.selling_price ? 'border-red-400 focus:border-red-500' : 'border-slate-200'
                                            }`}
                                        />
                                    </div>
                                    {errors.selling_price && <p className="text-[10px] text-red-500 font-semibold">{errors.selling_price}</p>}
                                </div>
                            </div>

                            {/* discount badge display */}
                            {discountPercentage > 0 && (
                                <div className="flex items-center gap-2 text-xs font-bold text-primary bg-primary/10 px-3.5 py-2 rounded-xl w-fit">
                                    <CheckCircle2 className="h-4 w-4" />
                                    <span>Discount Calculated: {discountPercentage}% Off MRP</span>
                                </div>
                            )}
                        </div>

                        {/* Stock Quantity */}
                        <div className="space-y-1.5">
                            <label htmlFor="stock" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                <Package className="h-3.5 w-3.5 text-slate-400" />
                                Available Stock
                            </label>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setData('stock', Math.max(0, parseInt(data.stock) - 1))}
                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-lg font-bold text-slate-600 hover:bg-slate-50 transition-colors select-none cursor-pointer"
                                >
                                    -
                                </button>
                                <input
                                    id="stock"
                                    type="number"
                                    value={data.stock}
                                    onChange={(e) => setData('stock', Math.max(0, parseInt(e.target.value) || 0))}
                                    className="h-9 w-20 rounded-lg border border-slate-200 bg-white text-center text-xs font-bold text-slate-700 focus:border-primary focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setData('stock', parseInt(data.stock) + 1)}
                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-lg font-bold text-slate-600 hover:bg-slate-50 transition-colors select-none cursor-pointer"
                                >
                                    +
                                </button>
                                <span className="text-[10px] text-slate-400 font-medium">
                                    Total copies ready for sale
                                </span>
                            </div>
                            {errors.stock && <p className="text-[10px] text-red-500 font-semibold">{errors.stock}</p>}
                        </div>

                        {/* Description Textarea */}
                        <div className="space-y-1.5">
                            <label htmlFor="description" className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Book Summary / Description
                            </label>
                            <textarea
                                id="description"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Enter synopsis, publishing context, book quality, or special descriptions..."
                                rows={4}
                                className={`w-full rounded-lg border py-2.5 px-3 text-xs text-slate-700 placeholder-slate-400 transition-colors focus:border-primary focus:outline-none bg-white resize-none ${
                                    errors.description ? 'border-red-400 focus:border-red-500' : 'border-slate-200'
                                }`}
                            />
                            {errors.description && <p className="text-[10px] text-red-500 font-semibold">{errors.description}</p>}
                        </div>

                    </div>
                </div>

                {/* ── Right Column: Book Cover Images (1/3 col) ── */}
                <div className="space-y-5">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                        <div className="space-y-1">
                            <h3 className="text-xs font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                                <ImageIcon className="h-4 w-4 text-primary" />
                                Book Cover Images
                            </h3>
                            <p className="text-[9px] text-slate-450 leading-relaxed">
                                Upload up to 5 high-quality cover photos. The first image will be set as the main thumbnail. Max size: 2MB.
                            </p>
                        </div>

                        {/* Drop Upload Zone */}
                        <div className="relative group">
                            <div className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 relative bg-slate-50/50 hover:bg-white border-slate-350 hover:border-primary`}>
                                <input
                                    id="images_input"
                                    type="file"
                                    multiple
                                    accept="image/png,image/jpeg,image/jpg,image/webp"
                                    onChange={handleImageChange}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className="flex flex-col items-center justify-center space-y-1.5">
                                    <Upload className="h-7 w-7 text-slate-400 group-hover:text-primary transition-colors" />
                                    <span className="text-xs font-bold text-slate-700">
                                        Upload product photos
                                    </span>
                                    <span className="text-[9px] text-slate-450">
                                        Drag & drop or click to select
                                    </span>
                                </div>
                            </div>
                        </div>
                        {errors.images && <p className="text-[10px] text-red-500 font-semibold">{errors.images}</p>}

                        {/* Previews Thumbnails Grid */}
                        {imagePreviews.length > 0 && (
                            <div className="grid grid-cols-2 gap-3 pt-2">
                                {imagePreviews.map((previewUrl, index) => (
                                    <div 
                                        key={index} 
                                        className="group relative h-28 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center shadow-xs"
                                    >
                                        <img 
                                            src={previewUrl} 
                                            alt={`Preview ${index + 1}`} 
                                            className="w-full h-full object-cover"
                                        />

                                        {/* Cover overlay indicator */}
                                        {index === 0 ? (
                                            <span className="absolute top-1.5 left-1.5 bg-primary text-white text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded shadow-sm">
                                                Cover
                                            </span>
                                        ) : (
                                            <span className="absolute top-1.5 left-1.5 bg-slate-900/60 text-white text-[8px] font-bold uppercase px-1.5 py-0.5 rounded backdrop-blur-xs">
                                                Image {index + 1}
                                            </span>
                                        )}

                                        {/* Hover Overlay Delete Button */}
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-rose-600/90 text-white flex items-center justify-center hover:bg-rose-700 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity z-20 cursor-pointer"
                                            title="Delete image"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Listing Action Button */}
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:bg-opacity-95 hover:shadow-primary/35 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                    >
                        {processing ? (
                            <>
                                <svg className="h-4 w-4 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                </svg>
                                <span>Publishing Listing...</span>
                            </>
                        ) : (
                            <>
                                <Plus className="h-4.5 w-4.5" />
                                <span>List Book on KitabiAdda</span>
                            </>
                        )}
                    </button>
                </div>

            </form>
        </div>
    );
}

Create.layout = SellerLayout;
