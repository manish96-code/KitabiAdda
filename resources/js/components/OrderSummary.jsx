import React from 'react';
import { Percent, Truck, ShoppingBag, Tag, Coins } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

export default function OrderSummary({
    cart = [],
    summary = {},
    coupon = null,
    comboDiscountPercent = 10,
    showItemsPreview = false,
    className = "",
    children
}) {
    const {
        subtotal = 0,
        mrpTotal = 0,
        discount = 0,
        couponDiscount = 0,
        comboDiscount = 0,
        globalOfferDiscount = 0,
        globalOfferName = null,
        shipping = 0,
        total = 0,
        coinsDiscount = 0,
        coinsRedeemed = 0,
    } = summary;

    const totalItems = cart.reduce((acc, item) => acc + (item.quantity || 1), 0);

    return (
        <div className={`bg-white rounded-xl border border-slate-100 p-8 space-y-6 shadow-2xs ${className}`}>
            <h3 className="font-bold text-slate-900 text-xl font-serif flex items-center gap-2.5">
                <ShoppingBag className="h-5.5 w-5.5 text-indigo-600" />
                <span>Order Summary</span>
            </h3>

            {/* Mini cart items preview */}
            {showItemsPreview && cart.length > 0 && (
                <>
                    <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
                        {cart.map((item) => (
                            <div key={item.book.id} className="flex items-center gap-2.5 text-xs">
                                <div className="h-2 w-2 rounded-full bg-indigo-500/40 shrink-0" />
                                <span className="text-slate-600 font-medium truncate flex-1">{item.book.title}</span>
                                <span className="text-slate-400 font-semibold shrink-0">×{item.quantity}</span>
                            </div>
                        ))}
                    </div>
                    <div className="h-px bg-slate-100" />
                </>
            )}

            {/* Price Breakdown */}
            <div className="space-y-4 text-xs font-semibold">
                <div className="flex justify-between text-sm">
                    <span className="text-slate-400 font-medium">
                        Price ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                    </span>
                    <span className="text-slate-800 font-bold">{formatCurrency(mrpTotal)}</span>
                </div>

                {discount - (globalOfferDiscount || 0) > 0 && (
                    <div className="flex justify-between text-sm text-emerald-600 font-bold">
                        <span>MRP Discount</span>
                        <span>-{formatCurrency(discount - (globalOfferDiscount || 0))}</span>
                    </div>
                )}

                {globalOfferDiscount > 0 && (
                    <div className="flex justify-between text-sm text-emerald-600 font-bold">
                        <span>
                            Offer Discount {globalOfferName ? `(${globalOfferName})` : ''}
                        </span>
                        <span>-{formatCurrency(globalOfferDiscount)}</span>
                    </div>
                )}

                <div className="flex justify-between text-sm border-t border-slate-100/60 pt-2 pb-1">
                    <span className="text-slate-550 font-semibold">Subtotal</span>
                    <span className="text-slate-800 font-extrabold">{formatCurrency(subtotal)}</span>
                </div>

                {couponDiscount > 0 && (
                    <div className="flex justify-between text-sm text-emerald-600 font-bold">
                        <span className="flex items-center gap-1">
                            <Percent className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
                            Coupon Discount ({coupon?.code || coupon?.coupon_code})
                        </span>
                        <span>-{formatCurrency(couponDiscount)}</span>
                    </div>
                )}

                {comboDiscount > 0 && (
                    <div className="flex justify-between text-sm text-emerald-600 font-bold">
                        <span className="flex items-center gap-1">
                            Combo Discount ({comboDiscountPercent}%)
                        </span>
                        <span>-{formatCurrency(comboDiscount)}</span>
                    </div>
                )}

                {coinsDiscount > 0 && (
                    <div className="flex justify-between text-sm text-emerald-600 font-bold">
                        <span className="flex items-center gap-1.5">
                            <Coins className="h-3.5 w-3.5 text-emerald-600 fill-emerald-500/20" />
                            Coins Discount ({coinsRedeemed})
                        </span>
                        <span>-{formatCurrency(coinsDiscount)}</span>
                    </div>
                )}

                <div className="flex justify-between text-sm">
                    <span className="text-slate-400 font-medium">Shipping Charges</span>
                    <span className={`font-bold ${shipping === 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                        {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                    </span>
                </div>

                                {!showItemsPreview && shipping > 0 && (
                    <div className="bg-indigo-50/40 rounded-xl p-3 border border-indigo-100/50 flex items-start gap-2.5">
                        <Truck className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                        <p className="text-[11px] text-indigo-900 font-medium leading-relaxed">
                            Add items worth <span className="font-extrabold">{formatCurrency(499 - Math.round(subtotal))}</span> more to qualify for <span className="font-extrabold">FREE Shipping</span>!
                        </p>
                    </div>
                )}
            </div>

            <div className="border-t border-slate-100 pt-5">
                <div className="flex justify-between items-baseline mb-1.5">
                    <span className="text-sm font-bold text-slate-800">Total Amount</span>
                    <span className="text-3xl font-black text-slate-900 tracking-tight font-serif">
                        {formatCurrency(total)}
                    </span>
                </div>
                {mrpTotal > total && (
                    <div className="flex justify-end">
                        <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50/70 px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                            SAVE {formatCurrency(mrpTotal - total)} TOTAL
                        </span>
                    </div>
                )}
            </div>

            {/* Coupon Tag */}
            {showItemsPreview && coupon && (
                <div className="bg-emerald-50/60 border border-emerald-100 rounded px-3 py-2 flex items-center gap-2">
                    <Tag className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-[10px] font-bold text-emerald-700">
                        Coupon <span className="font-mono">{coupon.code || coupon.coupon_code}</span> applied — saving {formatCurrency(couponDiscount)}
                    </span>
                </div>
            )}

            {children}

            {/* Common Security & Promo Details */}
            <div className="space-y-3.5 mt-2">
                <p className="text-[10px] text-center text-slate-400 font-semibold leading-relaxed">
                    Secured with 256-bit SSL encryption
                </p>

                <div className="border border-indigo-100 bg-indigo-50/20 rounded-xl p-4 flex gap-3 items-start">
                    <Truck className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-[11px] font-semibold text-slate-600 leading-tight">
                        <p className="text-slate-800 font-bold">Free Express Shipping for Club Members</p>
                        <p className="text-[10px] text-slate-500">Join KitabiAdda Literary Club</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
