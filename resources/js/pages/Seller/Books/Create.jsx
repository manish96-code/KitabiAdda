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
    CheckCircle2,
    Ruler,
    Globe,
    Hash,
    Building2,
    Layers,
    Calendar,
    BookCopy,
    ChevronRight,
    ChevronLeft,
    Check
} from 'lucide-react';
import toast from 'react-hot-toast';

/* ─── Reusable Input Field ─── */
function InputField({ id, label, icon: Icon, type = 'text', placeholder, value, onChange, error, required = false, ...props }) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                {Icon && <Icon className="h-4 w-4 text-slate-400" />}
                {label}
                {required && <span className="text-rose-500">*</span>}
            </label>
            <input
                id={id}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full rounded-xl border-1.5 py-2.5 px-3.5 text-sm text-slate-700 placeholder-slate-400 transition-all focus:ring-4 focus:ring-primary/10 focus:border-primary focus:outline-none bg-slate-50/50 hover:bg-white focus:bg-white ${
                    error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200'
                }`}
                {...props}
            />
            {error && <p className="text-xs text-red-500 font-semibold mt-1">{error}</p>}
        </div>
    );
}

/* ─── Reusable Select Field ─── */
function SelectField({ id, label, icon: Icon, value, onChange, error, required = false, children }) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                {Icon && <Icon className="h-4 w-4 text-slate-400" />}
                {label}
                {required && <span className="text-rose-500">*</span>}
            </label>
            <select
                id={id}
                value={value}
                onChange={onChange}
                className={`w-full rounded-xl border-1.5 py-2.5 px-3.5 text-sm text-slate-700 transition-all focus:ring-4 focus:ring-primary/10 focus:border-primary focus:outline-none bg-slate-50/50 hover:bg-white focus:bg-white appearance-none ${
                    error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200'
                }`}
            >
                {children}
            </select>
            {error && <p className="text-xs text-red-500 font-semibold mt-1">{error}</p>}
        </div>
    );
}

export default function Create({ categories = [] }) {
    const [currentStep, setCurrentStep] = useState(1);
    const totalSteps = 4;

    const [imagePreviews, setImagePreviews] = useState([]);
    const [imageError, setImageError] = useState('');
    
    const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
        book_id: '',
        title: '',
        author: '',
        category_id: '',
        isbn_10: '',
        isbn_13: '',
        publisher: '',
        edition: '',
        language: 'Hindi',
        condition: 'new',
        pages: '',
        publication_year: '',
        mrp: '',
        selling_price: '',
        stock: 5,
        description: '',
        weight: '',
        length: '',
        breadth: '',
        height: '',
        images: [],
    });

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        if (data.images.length + files.length > 5) {
            toast.error('You can upload a maximum of 5 images.');
            return;
        }

        const validFiles = [];
        const newPreviews = [];

        files.forEach(file => {
            if (file.size > 2 * 1024 * 1024) {
                toast.error(`"${file.name}" is too large. Max size is 2MB.`);
                return;
            }
            if (!file.type.startsWith('image/')) {
                toast.error(`"${file.name}" is not a valid image file.`);
                return;
            }
            validFiles.push(file);
            newPreviews.push(URL.createObjectURL(file));
        });

        if (validFiles.length > 0) setImageError('');
        const updatedImages = [...data.images, ...validFiles];
        setData('images', updatedImages);
        setImagePreviews([...imagePreviews, ...newPreviews]);
    };

    const removeImage = (index) => {
        URL.revokeObjectURL(imagePreviews[index]);
        const updatedImages = data.images.filter((_, i) => i !== index);
        const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
        setData('images', updatedImages);
        setImagePreviews(updatedPreviews);
    };

    const calculateDiscount = () => {
        const mrpNum = parseFloat(data.mrp);
        const sellNum = parseFloat(data.selling_price);
        if (mrpNum > 0 && sellNum > 0 && sellNum <= mrpNum) {
            return Math.round(((mrpNum - sellNum) / mrpNum) * 100);
        }
        return 0;
    };
    const discountPercentage = calculateDiscount();

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Final validation before submit
        if (data.images.length === 0) {
            setImageError('Please upload at least one book cover image.');
            return;
        }
        setImageError('');

        post(route('seller.books.store', { step: 4 }), {
            forceFormData: true,
            onSuccess: () => {
                toast.success('Book listed successfully!');
            },
            onError: (errs) => {
                toast.error('Please check the highlighted fields.');
            }
        });
    };

    const nextStep = () => {
        post(route('seller.books.store', { step: currentStep }), {
            preserveState: true,
            preserveScroll: true,
            onSuccess: (page) => {
                if (page.props.flash?.book_id && !data.book_id) {
                    setData('book_id', page.props.flash.book_id);
                }
                setCurrentStep(prev => Math.min(prev + 1, totalSteps));
            },
            onError: () => {
                toast.error('Please fix the errors before continuing.');
            }
        });
    };

    const prevStep = () => {
        clearErrors(); // Clear errors when going back
        setCurrentStep(prev => Math.max(prev - 1, 1));
    };

    const steps = [
        { num: 1, title: 'Basic Info', icon: BookCopy, desc: 'Title, Author & Category' },
        { num: 2, title: 'Publication', icon: FileText, desc: 'Publisher & Edition' },
        { num: 3, title: 'Pricing & Stock', icon: Coins, desc: 'MRP, Price & Inventory' },
        { num: 4, title: 'Media', icon: ImageIcon, desc: 'Book Covers' },
    ];

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-10">
            <Head title="List a New Book - KitabiAdda" />

            {/* ─── HEADER ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                        <span className="bg-primary/10 text-primary p-2 rounded-xl">
                            <BookOpen className="h-6 w-6" />
                        </span>
                        List a New Book
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 pl-12">
                        Add a new physical book to your digital storefront.
                    </p>
                </div>
                <Link
                    href={route('seller.books.index')}
                    className="inline-flex h-10 px-4 items-center justify-center gap-2 rounded-xl border-1.5 border-slate-200 bg-white text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Books</span>
                </Link>
            </div>

            {/* ─── PROGRESS BAR ─── */}
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200/60">
                <div className="flex flex-col sm:flex-row justify-between gap-4">
                    {steps.map((step, idx) => {
                        const Icon = step.icon;
                        const isActive = currentStep === step.num;
                        const isCompleted = currentStep > step.num;
                        return (
                            <div key={step.num} className="flex-1 relative">
                                <div className="flex items-center gap-4">
                                    <div className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${
                                        isActive ? 'bg-primary text-white shadow-md shadow-primary/30' 
                                        : isCompleted ? 'bg-emerald-100 text-emerald-600' 
                                        : 'bg-slate-100 text-slate-400'
                                    }`}>
                                        {isCompleted ? <Check className="h-5 w-5" /> : step.num}
                                    </div>
                                    <div className="hidden sm:block">
                                        <p className={`text-sm font-bold ${isActive ? 'text-slate-800' : isCompleted ? 'text-slate-700' : 'text-slate-400'}`}>
                                            {step.title}
                                        </p>
                                        <p className="text-[10px] text-slate-400">{step.desc}</p>
                                    </div>
                                </div>
                                {idx !== steps.length - 1 && (
                                    <div className={`hidden sm:block absolute top-5 left-12 right-0 h-0.5 -mt-[1px] ml-4 mr-2 ${isCompleted ? 'bg-emerald-200' : 'bg-slate-100'}`} />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* ─── FORM CONTENT ─── */}
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-200/60">
                
                {/* ── STEP 1: BASIC INFO ── */}
                <div className={`${currentStep === 1 ? 'block animate-fade-in-up' : 'hidden'}`}>
                    <div className="mb-8">
                        <h3 className="text-lg font-extrabold text-slate-800">Basic Information</h3>
                        <p className="text-sm text-slate-500">Provide the fundamental details about the book.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputField id="title" label="Book Title" icon={BookCopy} placeholder="e.g. The Alchemist" value={data.title} onChange={e => setData('title', e.target.value)} error={errors.title} required />
                        <InputField id="author" label="Author Name" icon={Building2} placeholder="e.g. Paulo Coelho" value={data.author} onChange={e => setData('author', e.target.value)} error={errors.author} required />
                        
                        <SelectField id="category" label="Category" icon={Tag} value={data.category_id} onChange={e => setData('category_id', e.target.value)} error={errors.category_id} required>
                            <option value="">Select a book genre...</option>
                            {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                        </SelectField>

                        <SelectField id="language" label="Language" icon={Globe} value={data.language} onChange={e => setData('language', e.target.value)} error={errors.language} required>
                            <option value="Hindi">Hindi</option>
                            <option value="English">English</option>
                            <option value="Urdu">Urdu</option>
                            <option value="Bengali">Bengali</option>
                            <option value="Tamil">Tamil</option>
                            <option value="Telugu">Telugu</option>
                            <option value="Marathi">Marathi</option>
                            <option value="Gujarati">Gujarati</option>
                            <option value="Kannada">Kannada</option>
                            <option value="Punjabi">Punjabi</option>
                            <option value="Other">Other</option>
                        </SelectField>

                        <div className="md:col-span-2 space-y-2">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                <Layers className="h-4 w-4 text-slate-400" /> Book Condition <span className="text-rose-500">*</span>
                            </label>
                            <div className="flex flex-wrap gap-3">
                                {[
                                    { value: 'new', label: 'Brand New', emoji: '✨' },
                                    { value: 'like_new', label: 'Like New', emoji: '👌' },
                                    { value: 'good', label: 'Good', emoji: '👍' },
                                    { value: 'fair', label: 'Fair', emoji: '📖' },
                                    { value: 'poor', label: 'Poor', emoji: '📕' },
                                ].map(opt => (
                                    <button
                                        key={opt.value} type="button" onClick={() => setData('condition', opt.value)}
                                        className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border-1.5 transition-all duration-200 ${
                                            data.condition === opt.value
                                                ? 'bg-primary text-white border-primary shadow-md shadow-primary/20 scale-[1.02]'
                                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                        }`}
                                    >
                                        <span>{opt.emoji}</span> <span>{opt.label}</span>
                                    </button>
                                ))}
                            </div>
                            {errors.condition && <p className="text-xs text-red-500 font-semibold mt-1">{errors.condition}</p>}
                        </div>

                        <div className="md:col-span-2 space-y-2">
                            <label htmlFor="description" className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Book Summary / Description
                            </label>
                            <textarea
                                id="description" value={data.description} onChange={e => setData('description', e.target.value)}
                                placeholder="Write a compelling description of the book..."
                                rows={4}
                                className={`w-full rounded-xl border-1.5 py-3 px-4 text-sm text-slate-700 placeholder-slate-400 transition-all focus:ring-4 focus:ring-primary/10 focus:border-primary focus:outline-none bg-slate-50/50 hover:bg-white focus:bg-white resize-y ${
                                    errors.description ? 'border-red-400 focus:border-red-500' : 'border-slate-200'
                                }`}
                            />
                            {errors.description && <p className="text-xs text-red-500 font-semibold">{errors.description}</p>}
                        </div>
                    </div>
                </div>

                {/* ── STEP 2: PUBLICATION DETAILS ── */}
                <div className={`${currentStep === 2 ? 'block animate-fade-in-up' : 'hidden'}`}>
                    <div className="mb-8">
                        <h3 className="text-lg font-extrabold text-slate-800">Publication Details</h3>
                        <p className="text-sm text-slate-500">Identifiers and publishing information.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputField id="publisher" label="Publisher" icon={Building2} placeholder="e.g. HarperCollins" value={data.publisher} onChange={e => setData('publisher', e.target.value)} error={errors.publisher} required />
                        <InputField id="edition" label="Edition" icon={BookCopy} placeholder="e.g. 3rd Edition" value={data.edition} onChange={e => setData('edition', e.target.value)} error={errors.edition} required />
                        <InputField id="isbn_10" label="ISBN-10" icon={Hash} placeholder="e.g. 0062315005" value={data.isbn_10} onChange={e => setData('isbn_10', e.target.value)} error={errors.isbn_10} maxLength={10} />
                        <InputField id="isbn_13" label="ISBN-13" icon={Hash} placeholder="e.g. 9780062315007" value={data.isbn_13} onChange={e => setData('isbn_13', e.target.value)} error={errors.isbn_13} maxLength={13} />
                        <InputField id="pages" label="Total Pages" icon={FileText} type="number" placeholder="e.g. 320" value={data.pages} onChange={e => setData('pages', e.target.value)} error={errors.pages} min={1} />
                        <InputField id="publication_year" label="Publication Year" icon={Calendar} type="number" placeholder={`e.g. ${new Date().getFullYear()}`} value={data.publication_year} onChange={e => setData('publication_year', e.target.value)} error={errors.publication_year} min={1900} max={new Date().getFullYear()} />
                    </div>
                </div>

                {/* ── STEP 3: PRICING & INVENTORY ── */}
                <div className={`${currentStep === 3 ? 'block animate-fade-in-up' : 'hidden'}`}>
                    <div className="mb-8">
                        <h3 className="text-lg font-extrabold text-slate-800">Pricing & Inventory</h3>
                        <p className="text-sm text-slate-500">Set your selling price, MRP, and available stock.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
                        {/* Pricing Box */}
                        <div className="p-6 rounded-2xl bg-slate-50/50 border border-slate-100 space-y-6">
                            <div className="flex items-center gap-2 mb-2">
                                <Coins className="h-5 w-5 text-amber-500" />
                                <h4 className="font-bold text-slate-700">Pricing Configuration</h4>
                            </div>
                            <div className="space-y-1.5">
                                <label htmlFor="mrp" className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    Maximum Retail Price (MRP) <span className="text-rose-500">*</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 font-semibold text-sm">₹</span>
                                    <input id="mrp" type="number" value={data.mrp} onChange={e => setData('mrp', e.target.value)} placeholder="500" min="1" className={`w-full rounded-xl border-1.5 py-2.5 pr-4 pl-8 text-sm font-bold text-slate-700 transition-all focus:ring-4 focus:ring-primary/10 focus:border-primary focus:outline-none ${errors.mrp ? 'border-red-400 focus:border-red-500' : 'border-slate-200'}`} />
                                </div>
                                {errors.mrp && <p className="text-xs text-red-500 font-semibold">{errors.mrp}</p>}
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="selling_price" className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    Selling Price <span className="text-rose-500">*</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 font-semibold text-sm">₹</span>
                                    <input id="selling_price" type="number" value={data.selling_price} onChange={e => setData('selling_price', e.target.value)} placeholder="399" min="1" className={`w-full rounded-xl border-1.5 py-2.5 pr-4 pl-8 text-sm font-bold text-slate-700 transition-all focus:ring-4 focus:ring-primary/10 focus:border-primary focus:outline-none ${errors.selling_price ? 'border-red-400 focus:border-red-500' : 'border-slate-200'}`} />
                                </div>
                                {errors.selling_price && <p className="text-xs text-red-500 font-semibold">{errors.selling_price}</p>}
                            </div>

                            {discountPercentage > 0 && (
                                <div className="flex items-center justify-center gap-2 text-sm font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-4 py-3 rounded-xl animate-fade-in">
                                    <CheckCircle2 className="h-4 w-4" />
                                    <span>Offering {discountPercentage}% Off</span>
                                </div>
                            )}
                        </div>

                        <div className="space-y-10">
                            {/* Stock */}
                            <div className="space-y-3">
                                <label htmlFor="stock" className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                    <Package className="h-4 w-4 text-slate-400" /> Available Stock <span className="text-rose-500">*</span>
                                </label>
                                <div className="flex items-center gap-4">
                                    <button type="button" onClick={() => setData('stock', Math.max(0, parseInt(data.stock) - 1))} className="flex h-11 w-11 items-center justify-center rounded-xl border-1.5 border-slate-200 bg-white text-xl font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">-</button>
                                    <input id="stock" type="number" value={data.stock} onChange={e => setData('stock', Math.max(0, parseInt(e.target.value) || 0))} className="h-11 w-24 rounded-xl border-1.5 border-slate-200 bg-white text-center text-lg font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none" />
                                    <button type="button" onClick={() => setData('stock', parseInt(data.stock) + 1)} className="flex h-11 w-11 items-center justify-center rounded-xl border-1.5 border-slate-200 bg-white text-xl font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">+</button>
                                </div>
                                {errors.stock && <p className="text-xs text-red-500 font-semibold">{errors.stock}</p>}
                            </div>

                            {/* Dimensions */}
                            <div className="space-y-4">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                    <Ruler className="h-4 w-4 text-slate-400" /> Shipping Dimensions <span className="normal-case text-slate-400 font-normal">(Optional)</span>
                                </label>
                                <div className="grid grid-cols-2 gap-4">
                                    <InputField id="weight" label="Weight (g)" type="number" placeholder="350" value={data.weight} onChange={e => setData('weight', e.target.value)} error={errors.weight} min={0} step="0.01" />
                                    <InputField id="length" label="Length (cm)" type="number" placeholder="22" value={data.length} onChange={e => setData('length', e.target.value)} error={errors.length} min={0} step="0.01" />
                                    <InputField id="breadth" label="Breadth (cm)" type="number" placeholder="14" value={data.breadth} onChange={e => setData('breadth', e.target.value)} error={errors.breadth} min={0} step="0.01" />
                                    <InputField id="height" label="Height (cm)" type="number" placeholder="2.5" value={data.height} onChange={e => setData('height', e.target.value)} error={errors.height} min={0} step="0.01" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── STEP 4: MEDIA & FINISH ── */}
                <div className={`${currentStep === 4 ? 'block animate-fade-in-up' : 'hidden'}`}>
                    <div className="mb-8">
                        <h3 className="text-lg font-extrabold text-slate-800">Book Cover Images</h3>
                        <p className="text-sm text-slate-500">Upload up to 5 attractive photos of your book. The first image is the cover.</p>
                    </div>

                    <div className="max-w-2xl mx-auto">
                        <div className="relative group mb-6">
                            <div className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 relative bg-slate-50/50 hover:bg-primary/5 ${imageError ? 'border-red-300' : 'border-slate-300 hover:border-primary'}`}>
                                <input id="images_input" type="file" multiple accept="image/png,image/jpeg,image/jpg,image/webp" onChange={handleImageChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                                <div className="flex flex-col items-center justify-center space-y-3">
                                    <div className="h-14 w-14 rounded-full bg-white shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                        <Upload className="h-6 w-6 text-slate-500 group-hover:text-primary transition-colors" />
                                    </div>
                                    <div>
                                        <span className="text-sm font-bold text-slate-700 block">Click or drag images here</span>
                                        <span className="text-xs text-slate-400 mt-1 block">PNG, JPG up to 2MB</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {(imageError || errors.images) && (
                            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-semibold mb-6 flex items-center gap-2">
                                <X className="h-4 w-4" />
                                {imageError || errors.images}
                            </div>
                        )}

                        {imagePreviews.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                                {imagePreviews.map((previewUrl, index) => (
                                    <div key={index} className="group relative aspect-[3/4] rounded-xl overflow-hidden border-2 border-slate-200 bg-slate-50 shadow-sm">
                                        <img src={previewUrl} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                                        {index === 0 && (
                                            <span className="absolute top-2 left-2 bg-primary text-white text-[10px] font-extrabold uppercase px-2 py-1 rounded-md shadow-sm">
                                                Cover
                                            </span>
                                        )}
                                        <button type="button" onClick={() => removeImage(index)} className="absolute top-2 right-2 h-7 w-7 rounded-full bg-rose-500/90 text-white flex items-center justify-center hover:bg-rose-600 shadow-md opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 z-20">
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── FOOTER NAVIGATION ── */}
                <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-between">
                    <button
                        type="button"
                        onClick={prevStep}
                        className={`inline-flex h-11 px-6 items-center justify-center gap-2 rounded-xl font-bold transition-all ${currentStep === 1 ? 'opacity-0 pointer-events-none' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                        <ChevronLeft className="h-4 w-4" /> Back
                    </button>

                    {currentStep < totalSteps ? (
                        <button
                            type="button"
                            onClick={nextStep}
                            className="inline-flex h-11 px-8 items-center justify-center gap-2 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-900 transition-all shadow-md shadow-slate-900/20"
                        >
                            Next Step <ChevronRight className="h-4 w-4" />
                        </button>
                    ) : (
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex h-11 px-8 items-center justify-center gap-2 rounded-xl bg-primary text-white font-bold hover:bg-primary/95 transition-all shadow-lg shadow-primary/30 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {processing ? (
                                <>
                                    <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                                    Publishing...
                                </>
                            ) : (
                                <>
                                    <Check className="h-5 w-5" /> Publish Book
                                </>
                            )}
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}

Create.layout = SellerLayout;
