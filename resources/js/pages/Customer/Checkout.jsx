import React, { useState, useEffect } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    MapPin, CreditCard, ShoppingBag, ArrowRight, ArrowLeft,
    Check, ShieldCheck, Truck, Package, Home, Briefcase, Globe,
    Plus, Percent, Tag, Loader2, ChevronRight, Clock, Banknote,
    CheckCircle2, CircleDot, MapPinned, PlusCircle, Coins
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import AddressForm from '../../components/AddressForm';
import toast from 'react-hot-toast';
import OrderSummary from '@/components/OrderSummary';
import { formatCurrency, getImageUrl } from '../../utils/helpers';

// Stepper Steps Config
const STEPS = [
    { id: 1, label: 'Delivery Address', icon: MapPin },
    { id: 2, label: 'Order Review', icon: Package },
    { id: 3, label: 'Payment', icon: CreditCard },
];

export default function Checkout({
    cart = [],
    coupon = null,
    addresses = [],
    summary = {},
    errors = {},
    razorpay_key = '',
    isBuyNow = false,
    redemption = {},
}) {
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedAddressId, setSelectedAddressId] = useState(
        () => addresses.find(a => a.is_default)?.id || addresses[0]?.id || null
    );
    const hasDigitalItem = cart.some(item => 
        item.variant && ['ebook', 'audiobook'].includes(item.variant.format?.toLowerCase())
    );

    const [paymentMethod, setPaymentMethod] = useState(() => hasDigitalItem ? 'online' : 'cod');
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    const [isCoinsRedeemed, setIsCoinsRedeemed] = useState(false);
    const { auth, settings } = usePage().props;
    const comboDiscountPercent = settings?.combo_discount !== undefined ? Number(settings.combo_discount) : 10;

    useEffect(() => {
        // Load Razorpay Standard Checkout SDK dynamically
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);
        return () => {
            if (document.body.contains(script)) {
                document.body.removeChild(script);
            }
        };
    }, []);

    useEffect(() => {
        if (addresses.length > 0) {
            const hasSelectedExist = addresses.some(a => a.id === selectedAddressId);
            if (!hasSelectedExist) {
                const defaultAddr = addresses.find(a => a.is_default) || addresses[0];
                setSelectedAddressId(defaultAddr.id);
            }
        } else {
            setSelectedAddressId(null);
        }
    }, [addresses, selectedAddressId]);

    const {
        subtotal = 0,
        mrpTotal = 0,
        discount = 0,
        couponDiscount = 0,
        comboDiscount = 0,
        shipping = 0,
        total = 0,
    } = summary;

    // Coins dynamic redemption discount value on client-side
    const maxCoinsRedeemable = redemption.active
        ? Math.min(
            redemption.available_coins || 0,
            Math.floor((subtotal - couponDiscount - comboDiscount + shipping) / (redemption.rate_rs || 1)) * (redemption.rate_coins || 1)
          )
        : 0;

    const coinsToUse = isCoinsRedeemed ? maxCoinsRedeemable : 0;
    const coinsDiscountValue = coinsToUse > 0 && redemption.rate_coins > 0
        ? Math.floor(coinsToUse / redemption.rate_coins) * redemption.rate_rs
        : 0;

    const finalClientTotal = Math.max(0, total - coinsDiscountValue);

    // Address Form
    const addressForm = useForm({
        receiver_name: '',
        receiver_phone: '',
        address_line_1: '',
        address_line_2: '',
        city: '',
        state: '',
        pincode: '',
        type: 'home',
        is_default: false,
    });

    const openNewAddressForm = () => {
        addressForm.setData({
            receiver_name: auth?.user?.name || '',
            receiver_phone: auth?.user?.mobile || '',
            address_line_1: '',
            address_line_2: '',
            city: '',
            state: '',
            pincode: '',
            type: 'home',
            is_default: false,
        });
        addressForm.clearErrors();
        setShowAddressForm(true);
    };

    const toggleAddressForm = () => {
        if (!showAddressForm) {
            openNewAddressForm();
        } else {
            setShowAddressForm(false);
            addressForm.reset();
        }
    };

    const handleAddressSubmit = (e) => {
        e.preventDefault();
        addressForm.post(route('customer.addresses.store'), {
            preserveScroll: true,
            onSuccess: () => {
                setShowAddressForm(false);
                addressForm.reset();
            },
        });
    };



    const getAddressTypeIcon = (type) => {
        switch (type) {
            case 'home': return <Home className="h-4 w-4" />;
            case 'work': return <Briefcase className="h-4 w-4" />;
            default: return <Globe className="h-4 w-4" />;
        }
    };

    const selectedAddress = addresses.find(a => a.id === selectedAddressId);

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Navigation
    const canProceedFromStep1 = selectedAddressId != null;
    const canProceedFromStep2 = true;
    const canProceedFromStep3 = paymentMethod === 'cod' || paymentMethod === 'online';

    const goNext = () => {
        if (currentStep === 1 && !canProceedFromStep1) {
            toast.error('Please select a delivery address');
            return;
        }
        if (currentStep < 3) setCurrentStep(currentStep + 1);
    };

    const goBack = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
    };

    // Place Order
    const handlePlaceOrder = () => {
        if (!selectedAddressId) {
            toast.error('Please select a delivery address');
            setCurrentStep(1);
            return;
        }
        if (paymentMethod === 'online') {
            setIsPlacingOrder(true);
            const options = {
                key: razorpay_key,
                amount: Math.round(finalClientTotal * 100), // amount in paisa
                currency: "INR",
                name: "KitabiAdda",
                description: "Secure Book Checkout",
                handler: function (response) {
                    router.post(route('customer.checkout.placeOrder'), {
                        address_id: selectedAddressId,
                        payment_method: 'online',
                        razorpay_payment_id: response.razorpay_payment_id,
                        notes: '',
                        redeem_coins: coinsToUse,
                    }, {
                        onFinish: () => setIsPlacingOrder(false)
                    });
                },
                prefill: {
                    name: auth?.user?.name,
                    email: auth?.user?.email,
                    contact: selectedAddress?.receiver_phone
                },
                theme: {
                    color: "#4F46E5"
                },
                modal: {
                    ondismiss: function () {
                        toast.error("Payment cancelled.");
                        setIsPlacingOrder(false);
                    }
                }
            };
            const rzp = new window.Razorpay(options);
            rzp.open();
        } else {
            setIsPlacingOrder(true);
            router.post(route('customer.checkout.placeOrder'), {
                address_id: selectedAddressId,
                payment_method: 'cod',
                notes: '',
                redeem_coins: coinsToUse,
            }, {
                onFinish: () => setIsPlacingOrder(false)
            });
        }
    };

    return (
        <div className="min-h-screen bg-[#fcfbf7] paper-grain py-8 sm:py-12">
            <Head title="Checkout - KitabiAdda" />

            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

                {/* HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-6 mb-8 gap-4">
                    <div className="space-y-1.5">
                        <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5 font-serif">
                            <div className="h-8 w-8 rounded bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-white shrink-0">
                                <ShieldCheck className="h-4.5 w-4.5" />
                            </div>
                            Complete Order
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 font-medium">
                            Complete your purchase in just a few steps.
                        </p>
                    </div>
                    <Link
                        href={route('customer.cart.index')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Cart
                    </Link>
                </div>

                {/* LINEAR PROGRESS STEPPER */}
                <div className="mb-14 max-w-xl mx-auto px-4">
                    <div className="relative flex items-center justify-between">
                        {/* Connecting background track */}
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-0.5 bg-slate-200/80 z-0" />
                        {/* Active sliding track */}
                        <div
                            className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-primary transition-all duration-500 z-0"
                            style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
                        />

                        {STEPS.map((step, index) => {
                            const isActive = currentStep === step.id;
                            const isCompleted = currentStep > step.id;
                            const Icon = step.icon;

                            return (
                                <div key={step.id} className="relative z-10 flex flex-col items-center">
                                    <button
                                        onClick={() => {
                                            if (isCompleted) setCurrentStep(step.id);
                                        }}
                                        disabled={!isCompleted}
                                        className={`h-9 w-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 focus:outline-none ${isActive
                                            ? 'bg-primary border-primary text-white scale-110'
                                            : isCompleted
                                                ? 'bg-emerald-500 border-emerald-500 text-white cursor-pointer hover:bg-emerald-600 hover:border-emerald-600'
                                                : 'bg-white border-slate-200 text-slate-400 cursor-default'
                                            }`}
                                    >
                                        {isCompleted ? <Check className="h-4 w-4" /> : <Icon className="h-3.5 w-3.5" />}
                                    </button>
                                    <span className={`absolute top-11 whitespace-nowrap text-[10px] sm:text-xs font-bold transition-all duration-300 ${isActive ? 'text-primary' : isCompleted ? 'text-emerald-600' : 'text-slate-400'
                                        } ${index === 0 ? 'left-0 sm:left-1/2 sm:-translate-x-1/2' : index === STEPS.length - 1 ? 'right-0 sm:right-1/2 sm:translate-x-1/2' : 'left-1/2 -translate-x-1/2'
                                        }`}>
                                        {step.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ===== MAIN CONTENT GRID ===== */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                    {/* LEFT COLUMN: STEP CONTENT */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Dynamic Step Content Card */}
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs">
                            {/* ===== STEP 1: DELIVERY ADDRESS ===== */}
                            {currentStep === 1 && (
                                <div className="space-y-5 animate-[fadeIn_0.3s_ease-out]">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 font-serif">
                                                <MapPinned className="h-5 w-5 text-primary" />
                                                Select Delivery Address
                                            </h2>
                                            <p className="text-xs text-slate-400 mt-0.5">Choose where you'd like your books delivered</p>
                                        </div>
                                        <button
                                            onClick={toggleAddressForm}
                                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary/10 text-primary text-xs font-bold hover:bg-primary/15 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20"
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                            Add New
                                        </button>
                                    </div>

                                    {/* Inline Add Address Form */}
                                    {showAddressForm && (
                                        <AddressForm
                                            form={addressForm}
                                            onSubmit={handleAddressSubmit}
                                            onCancel={() => {
                                                setShowAddressForm(false);
                                                addressForm.reset();
                                            }}
                                            editingAddress={null}
                                        />
                                    )}

                                    {/* Address Grid */}
                                    {addresses.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {addresses.map((address) => {
                                                const isSelected = selectedAddressId === address.id;
                                                return (
                                                    <button
                                                        key={address.id}
                                                        onClick={() => setSelectedAddressId(address.id)}
                                                        className={`text-left rounded border-2 p-5 transition-all duration-200 cursor-pointer relative group focus:outline-none focus:ring-2 focus:ring-primary/20 ${isSelected
                                                            ? 'border-primary bg-primary/[0.03]'
                                                            : 'border-slate-200/80 bg-white hover:border-slate-300'
                                                            }`}
                                                    >
                                                        {/* Selection indicator */}
                                                        <div className={`absolute top-3.5 right-3.5 h-6 w-6 rounded-full flex items-center justify-center transition-all ${isSelected
                                                            ? 'bg-primary text-white scale-100'
                                                            : 'bg-slate-50 text-slate-300 border border-slate-200 scale-90 group-hover:scale-100'
                                                            }`}>
                                                            {isSelected ? <Check className="h-3.5 w-3.5" /> : <CircleDot className="h-3.5 w-3.5" />}
                                                        </div>

                                                        {/* Type badge */}
                                                        <div className="flex items-center gap-2 mb-3">
                                                            <div className={`h-8 w-8 rounded flex items-center justify-center ${isSelected ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-500'
                                                                }`}>
                                                                {getAddressTypeIcon(address.type)}
                                                            </div>
                                                            <span className="capitalize text-xs font-extrabold text-slate-800">
                                                                {address.type}
                                                            </span>
                                                            {address.is_default && (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-extrabold bg-emerald-50 text-emerald-600 border border-emerald-100">
                                                                    <Check className="h-2.5 w-2.5" />
                                                                    Default
                                                                </span>
                                                            )}
                                                        </div>

                                                        {/* Details */}
                                                        <div className="space-y-1.5">
                                                            <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                                                                <span className="capitalize">{address.receiver_name}</span>
                                                                <span className="h-3 w-px bg-slate-300" />
                                                                <span className="text-slate-500 font-semibold">{address.receiver_phone}</span>
                                                            </p>
                                                            <p className="text-[11px] text-slate-500 font-semibold leading-relaxed pr-6">
                                                                {address.address_line_1}
                                                                {address.address_line_2 && `, ${address.address_line_2}`}
                                                                <br />
                                                                <span className="capitalize">{address.city}, {address.state}</span> — <span className="font-mono font-extrabold">{address.pincode}</span>
                                                            </p>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        !showAddressForm && (
                                            <div className="bg-white rounded border border-dashed border-slate-300 p-10 text-center space-y-4">
                                                <div className="h-14 w-14 mx-auto rounded bg-slate-50 flex items-center justify-center text-slate-300">
                                                    <MapPin className="h-7 w-7" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-700">No saved addresses</p>
                                                    <p className="text-xs text-slate-400 mt-1">Add a delivery address to continue</p>
                                                </div>
                                                <button
                                                    onClick={openNewAddressForm}
                                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all cursor-pointer"
                                                >
                                                    <PlusCircle className="h-4 w-4" />
                                                    Add Address
                                                </button>
                                            </div>
                                        )
                                    )}
                                </div>
                            )}

                            {/* ===== STEP 2: ORDER REVIEW ===== */}
                            {currentStep === 2 && (
                                <div className="space-y-5 animate-[fadeIn_0.3s_ease-out]">
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 font-serif">
                                            <Package className="h-5 w-5 text-primary" />
                                            Review Your Order
                                        </h2>
                                        <p className="text-xs text-slate-400 mt-0.5">{totalItems} {totalItems === 1 ? 'item' : 'items'} in your order</p>
                                    </div>

                                    {/* Delivery Address Preview */}
                                    {selectedAddress && (
                                        <div className="bg-emerald-50/50 border border-emerald-100 rounded p-4 flex items-start gap-3">
                                            <div className="h-9 w-9 rounded bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                                                <Truck className="h-4.5 w-4.5" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs font-bold text-emerald-800">Delivering to</p>
                                                <p className="text-[11px] text-emerald-700 font-semibold leading-relaxed mt-0.5">
                                                    <span className="capitalize font-extrabold">{selectedAddress.receiver_name}</span> — {selectedAddress.address_line_1}
                                                    {selectedAddress.address_line_2 && `, ${selectedAddress.address_line_2}`},
                                                    {' '}<span className="capitalize">{selectedAddress.city}, {selectedAddress.state}</span> — {selectedAddress.pincode}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => setCurrentStep(1)}
                                                className="text-[10px] font-bold text-emerald-600 hover:text-emerald-800 shrink-0 cursor-pointer"
                                            >
                                                Change
                                            </button>
                                        </div>
                                    )}

                                    {/* Items List */}
                                    <div className="space-y-3">
                                        {cart.map((item) => {
                                            const resolvedImages = item.book.images?.length > 0
                                                ? item.book.images
                                                : (item.book.image_path ? [{ image_path: item.book.image_path, is_cover: true }] : []);
                                            const coverImage = resolvedImages.find(img => img.is_cover) || resolvedImages[0];
                                            const activeImage = getImageUrl(coverImage);

                                            return (
                                                <div key={item.variant?.id || item.book.id} className="bg-white/50 backdrop-blur-xs rounded border border-slate-200 p-4 flex gap-4 items-center">
                                                    {/* Cover */}
                                                    <div className="h-20 w-16 shrink-0 rounded bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-1.5">
                                                        {activeImage ? (
                                                            <img src={activeImage} alt={item.book.title} className="max-h-full max-w-full object-contain" />
                                                        ) : (
                                                            <ShoppingBag className="h-6 w-6 text-slate-300" />
                                                        )}
                                                    </div>
                                                    {/* Info */}
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs font-bold text-slate-800 truncate">
                                                            {item.book.title} {item.variant && <span className="text-[10px] text-indigo-600 font-sans font-semibold">({item.variant.format})</span>}
                                                        </p>
                                                        <p className="text-[10px] text-slate-405 mt-0.5">by <span className="font-semibold text-slate-550">{item.book.author?.name || item.book.author}</span></p>
                                                        <div className="flex items-center gap-2 mt-1.5">
                                                            <span className="text-sm font-extrabold text-slate-900">{formatCurrency(item.variant?.selling_price ?? item.book.selling_price)}</span>
                                                            {((item.variant?.mrp ?? item.book.mrp) > (item.variant?.selling_price ?? item.book.selling_price)) && (
                                                                <span className="text-[10px] text-slate-400 line-through">{formatCurrency(item.variant?.mrp ?? item.book.mrp)}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {/* Qty */}
                                                    <div className="shrink-0 text-center">
                                                        <span className="inline-flex h-8 px-3 items-center rounded bg-slate-100 text-xs font-bold text-slate-700">
                                                            Qty: {item.quantity}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* ===== STEP 3: PAYMENT ===== */}
                            {currentStep === 3 && (
                                <div className="space-y-5 animate-[fadeIn_0.3s_ease-out]">
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 font-serif">
                                            <CreditCard className="h-5 w-5 text-primary" />
                                            Payment Method
                                        </h2>
                                        <p className="text-xs text-slate-400 mt-0.5">Select how you'd like to pay</p>
                                    </div>

                                    {/* Payment Options */}
                                    <div className="space-y-3">
                                        {/* Notice for Digital Items */}
                                        {hasDigitalItem && (
                                            <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-5 flex items-start gap-3.5 mb-2">
                                                <div className="h-9 w-9 rounded bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 mt-0.5">
                                                    <ShoppingBag className="h-4.5 w-4.5" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-xs font-bold text-slate-800">Online Payment Required</p>
                                                    <p className="text-[11px] text-slate-500 font-semibold leading-relaxed mt-0.5">
                                                        Your order contains a digital item (E-Book/Audiobook). Since digital items are delivered instantly, Cash on Delivery (COD) is not available.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* COD */}
                                        {!hasDigitalItem && (
                                            <button
                                                onClick={() => setPaymentMethod('cod')}
                                                className={`w-full text-left rounded border-2 p-5 transition-all duration-200 cursor-pointer relative group focus:outline-none focus:ring-2 focus:ring-primary/20 ${paymentMethod === 'cod'
                                                    ? 'border-primary bg-primary/[0.03]'
                                                    : 'border-slate-200 bg-white/50 backdrop-blur-xs hover:border-slate-350'
                                                    }`}
                                            >
                                                <div className={`absolute top-4 right-4 h-6 w-6 rounded-full flex items-center justify-center transition-all ${paymentMethod === 'cod' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-300'
                                                    }`}>
                                                    {paymentMethod === 'cod' ? <Check className="h-3.5 w-3.5" /> : <CircleDot className="h-3.5 w-3.5" />}
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-12 w-12 rounded flex items-center justify-center ${paymentMethod === 'cod' ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-400'
                                                        }`}>
                                                        <Banknote className="h-6 w-6" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-extrabold text-slate-800">Cash on Delivery</p>
                                                        <p className="text-[11px] text-slate-400 font-medium mt-0.5">Pay when your books arrive at your doorstep</p>
                                                    </div>
                                                </div>
                                            </button>
                                        )}

                                        {/* Online Payment via Razorpay */}
                                        <button
                                            onClick={() => setPaymentMethod('online')}
                                            type="button"
                                            className={`w-full text-left rounded border-2 p-5 transition-all duration-200 cursor-pointer relative group focus:outline-none focus:ring-2 focus:ring-primary/20 ${paymentMethod === 'online'
                                                ? 'border-primary bg-primary/[0.03]'
                                                : 'border-slate-200 bg-white/50 backdrop-blur-xs hover:border-slate-350'
                                                }`}
                                        >
                                            <div className={`absolute top-4 right-4 h-6 w-6 rounded-full flex items-center justify-center transition-all ${paymentMethod === 'online' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-300'
                                                }`}>
                                                {paymentMethod === 'online' ? <Check className="h-3.5 w-3.5" /> : <CircleDot className="h-3.5 w-3.5" />}
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className={`h-12 w-12 rounded flex items-center justify-center ${paymentMethod === 'online' ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-400'
                                                    }`}>
                                                    <CreditCard className="h-6 w-6" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-extrabold text-slate-800">Online Payment</p>
                                                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">UPI, Debit/Credit Card, Net Banking (secured by Razorpay)</p>
                                                </div>
                                            </div>
                                        </button>
                                    </div>

                                    {/* Loyalty Coins Redemption Option */}
                                    {redemption.active && redemption.available_coins > 0 && (
                                        <div className="bg-amber-50/40 border border-amber-250/30 rounded-xl p-5 space-y-3 shadow-3xs">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex gap-2.5 items-start">
                                                    <div className="h-9 w-9 rounded-lg bg-amber-100/70 border border-amber-200/50 flex items-center justify-center text-amber-600 shrink-0">
                                                        <Coins className="h-5 w-5 fill-amber-500 text-amber-500 animate-pulse-slow" />
                                                    </div>
                                                    <div>
                                                        <h4 className="text-xs font-bold text-slate-800">Redeem Loyalty Coins</h4>
                                                        <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                                                            You have <span className="text-amber-600 font-black">{redemption.available_coins}</span> coins available.
                                                        </p>
                                                    </div>
                                                </div>
                                                <label className="relative inline-flex items-center cursor-pointer mt-0.5">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={isCoinsRedeemed}
                                                        onChange={(e) => setIsCoinsRedeemed(e.target.checked)}
                                                        className="sr-only peer"
                                                    />
                                                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                                                </label>
                                            </div>
                                            {isCoinsRedeemed && maxCoinsRedeemable > 0 && (
                                                <div className="text-[11px] text-amber-800 font-bold bg-amber-100/30 p-2.5 rounded-lg border border-amber-200/25 flex justify-between items-center">
                                                    <span>Redeeming {maxCoinsRedeemable} coins</span>
                                                    <span>-₹{coinsDiscountValue}</span>
                                                </div>
                                            )}
                                            {isCoinsRedeemed && maxCoinsRedeemable === 0 && (
                                                <p className="text-[10px] text-rose-500 font-semibold leading-relaxed">
                                                    Order total is already ₹0. Coins cannot be applied.
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {/* Delivery Summary on Step 3 */}
                                    {selectedAddress && (
                                        <div className="bg-slate-50 border border-slate-200/60 rounded p-4 flex items-start gap-3">
                                            <Truck className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-xs font-bold text-slate-700">Delivery to <span className="capitalize">{selectedAddress.receiver_name}</span></p>
                                                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                                                    {selectedAddress.address_line_1}, <span className="capitalize">{selectedAddress.city}</span> — {selectedAddress.pincode}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Security assurance */}
                                    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded p-4 flex items-center gap-3">
                                        <ShieldCheck className="h-8 w-8 text-emerald-600 shrink-0" />
                                        <div className="space-y-0.5">
                                            <p className="text-xs font-bold text-emerald-800">100% Safe & Secure</p>
                                            <p className="text-[10px] text-emerald-600/80 font-semibold">Your data is protected. We guarantee a safe shopping experience.</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* STEP NAVIGATION */}
                        {currentStep > 1 && (
                            <div className="flex items-center justify-start mt-8 pt-6 border-t border-slate-200/60">
                                <button
                                    onClick={goBack}
                                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-650 hover:bg-slate-50 transition-all cursor-pointer w-full sm:w-auto"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    Previous Step
                                </button>
                            </div>
                        )}
                    </div>
                    {/* RIGHT COLUMN: ORDER SUMMARY (STICKY) */}
                    <div className="lg:col-span-1">
                        <OrderSummary
                            cart={cart}
                            summary={{
                                ...summary,
                                total: finalClientTotal,
                                coinsDiscount: coinsDiscountValue,
                                coinsRedeemed: coinsToUse,
                            }}
                            coupon={coupon}
                            comboDiscountPercent={comboDiscountPercent}
                            showItemsPreview={false}
                            className="lg:sticky lg:top-6"
                        >
                            {/* Primary Step Transition / Place Order Button */}
                            {currentStep < 3 ? (
                                <button
                                    onClick={goNext}
                                    disabled={currentStep === 1 && !canProceedFromStep1}
                                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span>CONTINUE TO {currentStep === 1 ? 'REVIEW' : 'PAYMENT'}</span>
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                            ) : (
                                <button
                                    onClick={handlePlaceOrder}
                                    disabled={isPlacingOrder || !canProceedFromStep3}
                                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isPlacingOrder ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>PLACING ORDER...</span>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="h-4.5 w-4.5" />
                                            <span>PLACE ORDER — {formatCurrency(finalClientTotal)}</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </OrderSummary>
                    </div>
                </div>
            </div>

            {/* Animation keyframe */}
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(8px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}

Checkout.layout = (page) => <AppLayout children={page} />;
