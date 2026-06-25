import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import {
    ArrowLeft, Upload, X, Tag, Coins, Package, FileText,
    CheckCircle2, Ruler, Globe, Hash, Building2, Layers,
    Calendar, BookCopy, ChevronRight, ChevronLeft, Check,
    Image as ImageIcon,
    Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';

//  Small Helpers
const inputCls = (err) =>
    `w-full rounded-lg border-1.5 py-2.5 px-3.5 text-sm text-slate-700 placeholder-slate-400 transition-all focus:ring-4 focus:ring-primary/10 focus:border-primary focus:outline-none bg-slate-50/50 hover:bg-white focus:bg-white ${err ? 'border-red-400' : 'border-slate-200'}`;

const Label = ({ icon: Icon, label, required }) => (
    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
        {Icon && <Icon className="h-4 w-4 text-slate-400" />}
        {label}
        {required && <span className="text-rose-500">*</span>}
    </label>
);

const Err = ({ msg }) => msg ? <p className="text-xs text-red-500 font-semibold mt-1">{msg}</p> : null;

const Input = ({ id, label, icon, type = 'text', error, required, ...rest }) => (
    <div className="space-y-1.5">
        <Label icon={icon} label={label} required={required} />
        <input id={id} type={type} className={inputCls(error)} {...rest} />
        <Err msg={error} />
    </div>
);

const Select = ({ id, label, icon, error, required, children, ...rest }) => (
    <div className="space-y-1.5">
        <Label icon={icon} label={label} required={required} />
        <select id={id} className={`${inputCls(error)} appearance-none`} {...rest}>{children}</select>
        <Err msg={error} />
    </div>
);

//  Constants
const LANGUAGES = ['Hindi', 'English', 'Urdu', 'Bengali', 'Tamil', 'Telugu', 'Marathi', 'Gujarati', 'Kannada', 'Punjabi', 'Other'];
const CONDITIONS = [
    { value: 'new', label: 'Brand New', emoji: '✨' },
    { value: 'old', label: 'Old', emoji: '📕' },
];
const STEPS = [
    { num: 1, title: 'Basic Info', desc: 'Title, Author & Category' },
    { num: 2, title: 'Publication', desc: 'Publisher & Edition' },
    { num: 3, title: 'Pricing', desc: 'MRP, Price & Stock' },
    { num: 4, title: 'Images', desc: 'Book Covers' },
];


export default function BookForm({
    book,
    categories = [],
    pageTitle,
    pageSubtitle,
    pageIcon: PageIcon,
    cancelLabel = 'Back to Books',
    publishLabel = 'Publish Book',
}) {
    book = book || {};
    const [step, setStep] = useState(1);
    const [existingImages, setExistingImages] = useState(book.images || []);
    const [previews, setPreviews] = useState([]);
    const [imgErr, setImgErr] = useState('');
    const [authorSuggestions, setAuthorSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [authorPhotoPreview, setAuthorPhotoPreview] = useState(book.author?.photo || null);
    const [isNewAuthor, setIsNewAuthor] = useState(false);

    const initialCoverImg = book.images?.find(img => img.is_cover);

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        book_id: book.id || '',
        title: book.title || '',
        author: book.author?.name || book.author || '',
        author_about: book.author?.about || '',
        author_photo: null,
        category_id: book.category_id || '',
        publisher: book.publisher || '',
        edition: book.edition || '',
        language: book.language || 'Hindi',
        condition: book.condition || 'new',
        publication_year: book.publication_year || '',
        description: book.description || '',
        images: [],
        deleted_images: [],
        cover_image_id: initialCoverImg ? initialCoverImg.id : '',
        cover_image_index: initialCoverImg ? -1 : 0,
        variants: book.variants && book.variants.length > 0
            ? book.variants.map(v => ({
                id: v.id || '',
                format: v.format || 'paperback',
                mrp: v.mrp || '',
                selling_price: v.selling_price || '',
                stock: v.stock ?? '',
                isbn_10: v.isbn_10 || '',
                isbn_13: v.isbn_13 || '',
                pages: v.pages || '',
                weight: v.weight || '',
                length: v.length || '',
                breadth: v.breadth || '',
                height: v.height || '',
                file_path: v.file_path || null,
                file_id: v.file_id || null,
                file: null
            }))
            : [
                {
                    id: '',
                    format: 'paperback',
                    mrp: '',
                    selling_price: '',
                    stock: 0,
                    isbn_10: '',
                    isbn_13: '',
                    pages: '',
                    weight: '',
                    length: '',
                    breadth: '',
                    height: '',
                    file_path: null,
                    file_id: null,
                    file: null
                }
            ]
    });

    const handleVariantChange = (index, field, value) => {
        setData(prevData => {
            const newVariants = [...prevData.variants];
            newVariants[index] = {
                ...newVariants[index],
                [field]: value
            };
            return {
                ...prevData,
                variants: newVariants
            };
        });
    };

    const addVariant = () => {
        setData(prevData => ({
            ...prevData,
            variants: [
                ...prevData.variants,
                {
                    id: '',
                    format: 'paperback',
                    mrp: '',
                    selling_price: '',
                    stock: 0,
                    isbn_10: '',
                    isbn_13: '',
                    pages: '',
                    weight: '',
                    length: '',
                    breadth: '',
                    height: '',
                    file_path: null,
                    file_id: null,
                    file: null
                }
            ]
        }));
    };

    const removeVariant = (index) => {
        setData(prevData => ({
            ...prevData,
            variants: prevData.variants.filter((_, i) => i !== index)
        }));
    };

    const handleVariantFileChange = (index, file) => {
        if (file) {
            if (file.size > 20 * 1024 * 1024) {
                toast.error("Digital file must be under 20MB.");
                return;
            }
            handleVariantChange(index, 'file', file);
        }
    };

    const set = (key) => (e) => setData(key, e.target.value);

    const handleAuthorChange = async (val) => {
        setData('author', val);
        if (val.trim() === '') {
            setIsNewAuthor(false);
            setAuthorSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        // Assume it's a new author first, then check if we find an exact match below
        setIsNewAuthor(true);

        try {
            const res = await fetch(route('seller.authors.search', { query: val }));
            if (res.ok) {
                const list = await res.json();
                setAuthorSuggestions(list);
                setShowSuggestions(true);

                // If typed text matches an existing author exactly
                const exactMatch = list.find(a => a.name.toLowerCase().trim() === val.toLowerCase().trim());
                if (exactMatch) {
                    setIsNewAuthor(false);
                    setData(prev => ({
                        ...prev,
                        author_about: exactMatch.about || '',
                    }));
                    setAuthorPhotoPreview(exactMatch.photo || null);
                }
            }
        } catch (err) {
            console.error('Failed to fetch authors', err);
        }
    };

    const handleAuthorBlur = () => {
        setTimeout(() => {
            setShowSuggestions(false);
        }, 200);
    };

    /* ── Select Cover helper ── */
    const selectCover = (type, identifier) => {
        if (type === 'existing') {
            setData(prevData => ({
                ...prevData,
                cover_image_id: identifier,
                cover_image_index: -1,
            }));
            setExistingImages(prev => prev.map(img => ({
                ...img,
                is_cover: img.id === identifier
            })));
        } else if (type === 'new') {
            setData(prevData => ({
                ...prevData,
                cover_image_id: '',
                cover_image_index: identifier,
            }));
            setExistingImages(prev => prev.map(img => ({
                ...img,
                is_cover: false
            })));
        }
    };

    /* ── Image handlers ── */
    const onImages = (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        if (existingImages.length + data.images.length + files.length > 5) {
            toast.error('Maximum 5 images allowed.'); return;
        }
        const ok = [], urls = [];
        files.forEach(f => {
            if (f.size > 2 * 1024 * 1024) { toast.error(`"${f.name}" exceeds 2MB.`); return; }
            if (!f.type.startsWith('image/')) { toast.error(`"${f.name}" is not an image.`); return; }
            ok.push(f); urls.push(URL.createObjectURL(f));
        });
        if (ok.length) setImgErr('');
        
        // If there's no cover image currently, make the newly added first image the cover
        const hasExistingCover = existingImages.some(img => img.is_cover);
        if (!hasExistingCover && data.images.length === 0 && ok.length > 0) {
            setData(prevData => ({
                ...prevData,
                images: [...prevData.images, ...ok],
                cover_image_id: '',
                cover_image_index: 0,
            }));
        } else {
            setData('images', [...data.images, ...ok]);
        }
        setPreviews([...previews, ...urls]);
        e.target.value = null;
    };

    const delExisting = (id) => {
        const wasCover = existingImages.find(img => img.id === id)?.is_cover;
        const nextExisting = existingImages.filter(i => i.id !== id);
        setData('deleted_images', [...data.deleted_images, id]);
        setExistingImages(nextExisting);
        
        if (wasCover) {
            if (nextExisting.length > 0) {
                selectCover('existing', nextExisting[0].id);
            } else if (previews.length > 0) {
                selectCover('new', 0);
            }
        }
    };

    const delNew = (i) => {
        URL.revokeObjectURL(previews[i]);
        const remainingImages = data.images.filter((_, j) => j !== i);
        const remainingPreviews = previews.filter((_, j) => j !== i);
        
        setData('images', remainingImages);
        setPreviews(remainingPreviews);

        const wasCover = data.cover_image_index === i;
        if (wasCover) {
            if (existingImages.length > 0) {
                selectCover('existing', existingImages[0].id);
            } else if (remainingPreviews.length > 0) {
                selectCover('new', 0);
            }
        } else if (data.cover_image_index > i) {
            setData('cover_image_index', data.cover_image_index - 1);
        }
    };

    /* ── Navigation ── */
    const next = () => {
        post(route('seller.books.store', { step }), {
            preserveState: true,
            preserveScroll: true,
            forceFormData: true,
            onSuccess: (page) => {
                if (page.props.flash?.book_id && !data.book_id) setData('book_id', page.props.flash.book_id);
                setStep(s => Math.min(s + 1, 4));
            },
        });
    };
    const prev = () => { clearErrors(); setStep(s => Math.max(s - 1, 1)); };

    const submit = (action) => {
        if (!existingImages.length && !data.images.length) { setImgErr('Add at least one image.'); return; }
        setImgErr('');
        post(route('seller.books.store', { step: 4, action }), {
            forceFormData: true,
        });
    };

    /* ── Discount badge ── */
    const mrp = parseFloat(data.mrp), sp = parseFloat(data.selling_price);
    const discount = mrp > 0 && sp > 0 && sp <= mrp ? Math.round(((mrp - sp) / mrp) * 100) : 0;

    /* ════════════  RENDER  ════════════ */
    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-10">
            <Head title={`${pageTitle} - KitabiAdda`} />

            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                        <span className="bg-primary/10 text-primary p-2 rounded-lg">
                            {PageIcon && <PageIcon className="h-6 w-6" />}
                        </span>
                        {pageTitle}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 pl-12">{pageSubtitle}</p>
                </div>
                <Link href={route('seller.books.index')} className="inline-flex h-10 px-4 items-center gap-2 rounded-lg border-1.5 border-slate-200 bg-white text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
                    <ArrowLeft className="h-4 w-4" /> {cancelLabel}
                </Link>
            </div>

            {/* ── Stepper ── */}
            <div className="bg-white rounded-lg p-4 sm:p-6 border border-slate-200/60">
                <div className="flex flex-col sm:flex-row justify-between gap-4">
                    {STEPS.map((s, i) => (
                        <div key={s.num} className="flex-1 relative">
                            <div className="flex items-center gap-4">
                                <div className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${step === s.num ? 'bg-primary text-white shadow-md shadow-primary/30' : step > s.num ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                    {step > s.num ? <Check className="h-5 w-5" /> : s.num}
                                </div>
                                <div className="hidden sm:block">
                                    <p className={`text-sm font-bold ${step >= s.num ? 'text-slate-800' : 'text-slate-400'}`}>{s.title}</p>
                                    <p className="text-[10px] text-slate-400">{s.desc}</p>
                                </div>
                            </div>
                            {i < STEPS.length - 1 && <div className={`hidden sm:block absolute top-5 left-12 right-0 h-0.5 ml-4 mr-2 ${step > s.num ? 'bg-emerald-200' : 'bg-slate-100'}`} />}
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Form ── */}
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/60">

                {/* Step 1 — Basic Info */}
                {step === 1 && (
                    <div className="animate-fade-in-up space-y-6">
                        <div><h3 className="text-lg font-extrabold text-slate-800">Basic Information</h3></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Input id="title" label="Book Title" icon={BookCopy} placeholder="e.g. The Alchemist" value={data.title} onChange={set('title')} error={errors.title} required />
                            <div className="space-y-1.5 relative">
                                <Label icon={Building2} label="Author" required />
                                <input
                                    id="author"
                                    type="text"
                                    className={inputCls(errors.author)}
                                    placeholder="e.g. Paulo Coelho"
                                    value={data.author}
                                    onChange={(e) => handleAuthorChange(e.target.value)}
                                    onBlur={handleAuthorBlur}
                                    onFocus={() => {
                                        if (data.author.trim().length >= 1 && authorSuggestions.length > 0) {
                                            setShowSuggestions(true);
                                        }
                                    }}
                                    autoComplete="off"
                                />
                                <Err msg={errors.author} />

                                {showSuggestions && authorSuggestions.length > 0 && (
                                    <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto divide-y divide-slate-50">
                                        {authorSuggestions.map((author) => (
                                            <button
                                                key={author.id}
                                                type="button"
                                                className="w-full text-left px-4 py-2.5 text-sm text-slate-750 hover:bg-slate-50 hover:text-primary transition-colors focus:outline-none focus:bg-slate-50 font-medium"
                                                onMouseDown={(e) => {
                                                    e.preventDefault();
                                                    // console.log('Selected Author from Dropdown:', author.name);
                                                    setData((prevData) => ({
                                                        ...prevData,
                                                        author: author.name,
                                                        author_about: author.about || '',
                                                        author_photo: null,
                                                    }));
                                                    setAuthorPhotoPreview(author.photo || null);
                                                    setIsNewAuthor(false);
                                                    setAuthorSuggestions([]);
                                                    setShowSuggestions(false);
                                                }}
                                            >
                                                {author.name}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {isNewAuthor && (
                                <>
                                    <div className="space-y-1.5">
                                        <Label label="About the Author (Optional)" />
                                        <textarea
                                            id="author_about"
                                            value={data.author_about}
                                            onChange={set('author_about')}
                                            placeholder="Write a brief biography of the author..."
                                            rows={2.5}
                                            className={inputCls(errors.author_about) + ' resize-y'}
                                        />
                                        <Err msg={errors.author_about} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label label="Author's Photo (Optional)" />
                                        <div className="flex items-center gap-4 py-1.5 px-3 border border-slate-200 rounded-lg bg-slate-50/30">
                                            <input
                                                type="file"
                                                id="author_photo"
                                                accept="image/*"
                                                onChange={(e) => {
                                                    const file = e.target.files[0];
                                                    if (file) {
                                                        if (file.size > 2 * 1024 * 1024) {
                                                            toast.error("Author's photo exceeds 2MB.");
                                                            return;
                                                        }
                                                        setData('author_photo', file);
                                                        const reader = new FileReader();
                                                        reader.onloadend = () => {
                                                            setAuthorPhotoPreview(reader.result);
                                                        };
                                                        reader.readAsDataURL(file);
                                                    }
                                                }}
                                                className="hidden"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => document.getElementById('author_photo').click()}
                                                className="h-12 w-12 rounded-full border border-dashed border-slate-300 flex items-center justify-center bg-white hover:bg-slate-50 transition overflow-hidden shrink-0 cursor-pointer shadow-2xs"
                                            >
                                                {authorPhotoPreview ? (
                                                    <img src={authorPhotoPreview} className="h-full w-full object-cover" alt="Author preview" />
                                                ) : (
                                                    <Upload className="h-4 w-4 text-slate-400" />
                                                )}
                                            </button>
                                            <div className="text-[11px] text-slate-400">
                                                <p className="font-bold text-slate-500">Upload photo</p>
                                                <p>PNG, JPG, WEBP up to 2MB</p>
                                            </div>
                                        </div>
                                        <Err msg={errors.author_photo} />
                                    </div>
                                </>
                            )}
                            <Select id="category" label="Category" icon={Tag} value={data.category_id} onChange={set('category_id')} error={errors.category_id} required>
                                <option value="">Select genre...</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </Select>
                            <Select id="language" label="Language" icon={Globe} value={data.language} onChange={set('language')} error={errors.language} required>
                                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                            </Select>
                            <div className="md:col-span-2 space-y-2">
                                <Label icon={Layers} label="Book Condition" required />
                                <div className="flex flex-wrap gap-3">
                                    {CONDITIONS.map(o => (
                                        <button key={o.value} type="button" onClick={() => setData('condition', o.value)}
                                            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold border-1.5 transition-all ${data.condition === o.value ? 'bg-primary text-white border-primary shadow-md shadow-primary/20' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}>
                                            <span>{o.emoji}</span> {o.label}
                                        </button>
                                    ))}
                                </div>
                                <Err msg={errors.condition} />
                            </div>
                            <div className="md:col-span-2 space-y-1.5">
                                <Label label="Description" />
                                <textarea id="description" value={data.description} onChange={set('description')} placeholder="Write a short summary..." rows={3} className={inputCls(errors.description) + ' resize-y'} />
                                <Err msg={errors.description} />
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 2 — Publication */}
                {step === 2 && (
                    <div className="animate-fade-in-up space-y-6">
                        <div><h3 className="text-lg font-extrabold text-slate-800">Publication Details</h3></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Input id="publisher" label="Publisher" icon={Building2} placeholder="e.g. HarperCollins" value={data.publisher} onChange={set('publisher')} error={errors.publisher} required />
                            <Input id="edition" label="Edition" icon={BookCopy} placeholder="e.g. 3rd Edition" value={data.edition} onChange={set('edition')} error={errors.edition} required />
                            <Input id="publication_year" label="Publication Year" icon={Calendar} type="number" placeholder={`${new Date().getFullYear()}`} value={data.publication_year} onChange={set('publication_year')} error={errors.publication_year} min={1900} max={new Date().getFullYear()} />
                        </div>
                    </div>
                )}

                {/* Step 3 — Variants, Pricing & Stock */}
                {step === 3 && (
                    <div className="animate-fade-in-up space-y-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-extrabold text-slate-800">Book Formats & Pricing</h3>
                                <p className="text-xs text-slate-500 mt-0.5 font-semibold">Define different formats for your book (Paperback, Hardcover, E-Book, Audiobook).</p>
                            </div>
                            <button
                                type="button"
                                onClick={addVariant}
                                className="inline-flex h-9 px-4 items-center gap-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/95 transition-all shadow-md shrink-0 cursor-pointer"
                            >
                                <Plus className="h-4 w-4" /> Add Format
                            </button>
                        </div>

                        {errors.variants && (
                            <div className="bg-red-55 border border-red-100 text-red-650 px-4 py-2.5 rounded-lg text-sm font-semibold">
                                {errors.variants}
                            </div>
                        )}

                        <div className="space-y-6">
                            {data.variants.map((variant, index) => {
                                const isDigital = ['ebook', 'audiobook'].includes(variant.format);
                                const vMrp = parseFloat(variant.mrp), vSp = parseFloat(variant.selling_price);
                                const discount = vMrp > 0 && vSp > 0 && vSp <= vMrp ? Math.round(((vMrp - vSp) / vMrp) * 100) : 0;

                                return (
                                    <div key={index} className="border border-slate-200 rounded-xl p-5 sm:p-6 bg-slate-50/20 relative space-y-4 shadow-2xs">
                                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                                            <div className="flex items-center gap-2.5">
                                                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2.5 py-1 rounded-md">Format #{index + 1}</span>
                                                <select
                                                    value={variant.format}
                                                    onChange={(e) => handleVariantChange(index, 'format', e.target.value)}
                                                    className="rounded-lg border-slate-200 text-sm font-bold text-slate-700 py-1 px-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                                                >
                                                    <option value="paperback">Paperback (Softcover)</option>
                                                    <option value="hardcover">Hardcover</option>
                                                    <option value="ebook">E-Book (Digital PDF/EPUB)</option>
                                                    <option value="audiobook">Audiobook (Digital Audio)</option>
                                                </select>
                                            </div>
                                            {data.variants.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeVariant(index)}
                                                    className="inline-flex h-8 px-2.5 items-center gap-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-bold bg-white hover:bg-red-50 transition-colors cursor-pointer"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                            {/* MRP */}
                                            <div className="space-y-1.5">
                                                <Label label="MRP (₹)" required />
                                                <div className="relative">
                                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 font-semibold text-xs">₹</span>
                                                    <input
                                                        type="number"
                                                        value={variant.mrp}
                                                        onChange={(e) => handleVariantChange(index, 'mrp', e.target.value)}
                                                        placeholder="500"
                                                        min="1"
                                                        className={`${inputCls(errors[`variants.${index}.mrp`])} pl-7.5 font-bold`}
                                                    />
                                                </div>
                                                <Err msg={errors[`variants.${index}.mrp`]} />
                                            </div>

                                            {/* Selling Price */}
                                            <div className="space-y-1.5">
                                                <Label label="Selling Price (₹)" required />
                                                <div className="relative">
                                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 font-semibold text-xs">₹</span>
                                                    <input
                                                        type="number"
                                                        value={variant.selling_price}
                                                        onChange={(e) => handleVariantChange(index, 'selling_price', e.target.value)}
                                                        placeholder="399"
                                                        min="1"
                                                        className={`${inputCls(errors[`variants.${index}.selling_price`])} pl-7.5 font-bold`}
                                                    />
                                                </div>
                                                {discount > 0 && (
                                                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md mt-1 inline-block">Offering {discount}% Off</span>
                                                )}
                                                <Err msg={errors[`variants.${index}.selling_price`]} />
                                            </div>

                                            {/* Stock / File path */}
                                            {!isDigital ? (
                                                <div className="space-y-1.5">
                                                    <Label icon={Package} label="Stock Quantity" required />
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleVariantChange(index, 'stock', Math.max(0, +variant.stock - 1))}
                                                            className="h-10 w-10 rounded-lg border border-slate-200 bg-white text-lg font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer shadow-3xs"
                                                        >
                                                            −
                                                        </button>
                                                        <input
                                                            type="number"
                                                            value={variant.stock}
                                                            onChange={(e) => handleVariantChange(index, 'stock', Math.max(0, +e.target.value || 0))}
                                                            className="h-10 w-20 rounded-lg border border-slate-205 text-center text-sm font-bold focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => handleVariantChange(index, 'stock', +variant.stock + 1)}
                                                            className="h-10 w-10 rounded-lg border border-slate-200 bg-white text-lg font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer shadow-3xs"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                    <Err msg={errors[`variants.${index}.stock`]} />
                                                </div>
                                            ) : (
                                                <div className="space-y-1.5">
                                                    <Label label="Digital File Upload" required />
                                                    <div className="relative">
                                                        <input
                                                            type="file"
                                                            id={`file_${index}`}
                                                            accept={variant.format === 'ebook' ? '.pdf,.epub' : '.mp3'}
                                                            onChange={(e) => handleVariantFileChange(index, e.target.files[0])}
                                                            className="hidden"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => document.getElementById(`file_${index}`).click()}
                                                            className="w-full text-left rounded-lg border border-dashed border-slate-300 p-2.5 bg-white hover:bg-slate-50 transition text-slate-650 text-xs font-bold flex items-center gap-2 cursor-pointer shadow-4xs"
                                                        >
                                                            <Upload className="h-4 w-4 text-slate-400 shrink-0" />
                                                            <span className="truncate">
                                                                {variant.file ? variant.file.name : (variant.file_path ? 'Replace existing file' : `Upload ${variant.format === 'ebook' ? 'PDF/EPUB' : 'MP3'}`)}
                                                            </span>
                                                        </button>
                                                    </div>
                                                    {variant.file_path && !variant.file && (
                                                        <div className="text-[10px] text-slate-400 truncate mt-1">
                                                            Current: <a href={variant.file_path} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-bold">Download Link</a>
                                                        </div>
                                                    )}
                                                    <Err msg={errors[`variants.${index}.file`]} />
                                                </div>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                            {/* ISBN-10 */}
                                            <div className="space-y-1.5">
                                                <Label icon={Hash} label="ISBN-10" />
                                                <input
                                                    type="text"
                                                    value={variant.isbn_10}
                                                    onChange={(e) => handleVariantChange(index, 'isbn_10', e.target.value)}
                                                    placeholder="0062315005"
                                                    maxLength={10}
                                                    className={inputCls(errors[`variants.${index}.isbn_10`])}
                                                />
                                                <Err msg={errors[`variants.${index}.isbn_10`]} />
                                            </div>

                                            {/* ISBN-13 */}
                                            <div className="space-y-1.5">
                                                <Label icon={Hash} label="ISBN-13" />
                                                <input
                                                    type="text"
                                                    value={variant.isbn_13}
                                                    onChange={(e) => handleVariantChange(index, 'isbn_13', e.target.value)}
                                                    placeholder="9780062315007"
                                                    maxLength={13}
                                                    className={inputCls(errors[`variants.${index}.isbn_13`])}
                                                />
                                                <Err msg={errors[`variants.${index}.isbn_13`]} />
                                            </div>

                                            {/* Pages */}
                                            <div className="space-y-1.5">
                                                <Label icon={FileText} label="Total Pages" />
                                                <input
                                                    type="number"
                                                    value={variant.pages}
                                                    onChange={(e) => handleVariantChange(index, 'pages', e.target.value)}
                                                    placeholder="320"
                                                    min="1"
                                                    className={inputCls(errors[`variants.${index}.pages`])}
                                                />
                                                <Err msg={errors[`variants.${index}.pages`]} />
                                            </div>
                                        </div>

                                        {/* Dimensions for Physical formats only */}
                                        {!isDigital && (
                                            <div className="space-y-2 border-t border-slate-100 pt-3 mt-3">
                                                <Label icon={Ruler} label="Dimensions & Weight (Optional)" />
                                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                                    <div>
                                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Weight (g)</label>
                                                        <input type="number" value={variant.weight} onChange={(e) => handleVariantChange(index, 'weight', e.target.value)} placeholder="350" min="0" step="0.01" className={inputCls(errors[`variants.${index}.weight`]) + ' mt-1'} />
                                                    </div>
                                                    <div>
                                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Length (cm)</label>
                                                        <input type="number" value={variant.length} onChange={(e) => handleVariantChange(index, 'length', e.target.value)} placeholder="22" min="0" step="0.01" className={inputCls(errors[`variants.${index}.length`]) + ' mt-1'} />
                                                    </div>
                                                    <div>
                                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Breadth (cm)</label>
                                                        <input type="number" value={variant.breadth} onChange={(e) => handleVariantChange(index, 'breadth', e.target.value)} placeholder="14" min="0" step="0.01" className={inputCls(errors[`variants.${index}.breadth`]) + ' mt-1'} />
                                                    </div>
                                                    <div>
                                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Height (cm)</label>
                                                        <input type="number" value={variant.height} onChange={(e) => handleVariantChange(index, 'height', e.target.value)} placeholder="2.5" min="0" step="0.01" className={inputCls(errors[`variants.${index}.height`]) + ' mt-1'} />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Step 4 — Images */}
                {step === 4 && (
                    <div className="animate-fade-in-up space-y-6">
                        <div><h3 className="text-lg font-extrabold text-slate-800">Book Cover Images</h3><p className="text-sm text-slate-500">Max 5 images, 2MB each.</p></div>
                        <div className="max-w-2xl mx-auto">
                            <div className="relative group mb-6">
                                <div className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-all bg-slate-50/50 hover:bg-primary/5 ${imgErr ? 'border-red-300' : 'border-slate-300 hover:border-primary'}`}>
                                    <input type="file" multiple accept="image/*" onChange={onImages} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                                    <div className="flex flex-col items-center gap-2">
                                        <Upload className="h-8 w-8 text-slate-400 group-hover:text-primary transition-colors" />
                                        <span className="text-sm font-bold text-slate-600">Click or drag images</span>
                                    </div>
                                </div>
                            </div>
                            {(imgErr || errors.images) && <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg text-sm font-semibold mb-4 flex items-center gap-2"><X className="h-4 w-4" />{imgErr || errors.images}</div>}

                             {(existingImages.length > 0 || previews.length > 0) && (
                                <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
                                    {existingImages.map((img) => {
                                        const isCover = img.is_cover;
                                        return (
                                            <div key={img.id} className="group relative aspect-[3/4] rounded-lg overflow-hidden border-2 bg-slate-50 transition-all duration-300 hover:shadow-lg"
                                                 style={{ borderColor: isCover ? '#10b981' : '#f1f5f9' }}>
                                                <img src={img.image_path.startsWith('http') ? img.image_path : `/storage/${img.image_path}`} className="w-full h-full object-cover" />
                                                
                                                {/* Cover Badge */}
                                                {isCover && (
                                                    <span className="absolute top-2 left-2 bg-emerald-500 text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-lg z-20">Cover</span>
                                                )}
                                                
                                                {/* Hover Overlay */}
                                                <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-between p-2.5 z-10">
                                                    <div className="flex justify-end">
                                                        <button type="button" onClick={() => delExisting(img.id)} className="h-6 w-6 rounded-full bg-rose-500 text-white flex items-center justify-center hover:bg-rose-600 transition-colors shadow-md cursor-pointer"><X className="h-3.5 w-3.5" /></button>
                                                    </div>
                                                    {!isCover && (
                                                        <button type="button" onClick={() => selectCover('existing', img.id)} className="w-full py-1.5 rounded-lg bg-white text-slate-800 text-[10px] font-extrabold uppercase tracking-wider hover:bg-slate-100 hover:scale-[1.02] active:scale-100 transition-all shadow-md cursor-pointer">Set as Cover</button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {previews.map((url, i) => {
                                        const isCover = data.cover_image_index === i;
                                        return (
                                            <div key={i} className="group relative aspect-[3/4] rounded-lg overflow-hidden border-2 bg-slate-50 transition-all duration-300 hover:shadow-lg"
                                                 style={{ borderColor: isCover ? '#10b981' : '#f1f5f9' }}>
                                                <img src={url} className="w-full h-full object-cover" />
                                                
                                                {/* New/Cover Badge */}
                                                <span className={`absolute top-2 left-2 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-lg z-20 ${isCover ? 'bg-emerald-500 text-white' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                                                    {isCover ? 'Cover' : 'New'}
                                                </span>
                                                
                                                {/* Hover Overlay */}
                                                <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-between p-2.5 z-10">
                                                    <div className="flex justify-end">
                                                        <button type="button" onClick={() => delNew(i)} className="h-6 w-6 rounded-full bg-rose-500 text-white flex items-center justify-center hover:bg-rose-600 transition-colors shadow-md cursor-pointer"><X className="h-3.5 w-3.5" /></button>
                                                    </div>
                                                    {!isCover && (
                                                        <button type="button" onClick={() => selectCover('new', i)} className="w-full py-1.5 rounded-lg bg-white text-slate-800 text-[10px] font-extrabold uppercase tracking-wider hover:bg-slate-100 hover:scale-[1.02] active:scale-100 transition-all shadow-md cursor-pointer">Set as Cover</button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ── Footer Nav ── */}
                <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-between">
                    <button type="button" onClick={prev} className={`inline-flex h-11 px-6 items-center gap-2 rounded-lg font-bold transition-all ${step === 1 ? 'opacity-0 pointer-events-none' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                        <ChevronLeft className="h-4 w-4" /> Back
                    </button>

                    {step < 4 ? (
                        <button type="button" onClick={next} className="inline-flex h-11 px-8 items-center gap-2 rounded-lg bg-slate-800 text-white font-bold hover:bg-slate-900 transition-all shadow-md">
                            Next <ChevronRight className="h-4 w-4" />
                        </button>
                    ) : (
                        <div className="flex gap-3">
                            <button type="button" disabled={processing} onClick={() => submit('draft')} className="inline-flex h-11 px-6 items-center gap-2 rounded-lg border-2 border-slate-200 bg-white text-slate-600 font-bold hover:bg-slate-50 transition-all disabled:opacity-60">
                                Save as Draft
                            </button>
                            <button type="button" disabled={processing} onClick={() => submit('publish')} className="inline-flex h-11 px-8 items-center gap-2 rounded-lg bg-primary text-white font-bold hover:bg-primary/95 transition-all shadow-lg shadow-primary/30 disabled:opacity-60">
                                {processing ? 'Saving...' : <><Check className="h-5 w-5" /> {publishLabel}</>}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
