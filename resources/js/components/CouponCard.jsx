import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Tag, Percent } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

export default function CouponCard({ coupon = null, couponDiscount = 0, errors = {} }) {
    const [couponCode, setCouponCode] = useState('');

    const handleApplyCoupon = (e) => {
        e.preventDefault();
        if (!couponCode.trim()) return;

        router.post(route('customer.cart.coupon.apply'), {
            coupon_code: couponCode
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setCouponCode('');
            }
        });
    };

    const handleRemoveCoupon = () => {
        router.post(route('customer.cart.coupon.remove'), {}, {
            preserveScroll: true,
        });
    };

    return (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                <Tag className="h-4 w-4 text-primary" />
                <span>Apply Promo Coupon</span>
            </div>
            {coupon ? (
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-3.5 flex items-center justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-emerald-800 border border-dashed border-emerald-300 px-2 py-0.5 rounded bg-emerald-50 text-xs">
                                {coupon.code}
                            </span>
                            <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Applied</span>
                        </div>
                        <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                            You saved <span className="font-extrabold text-emerald-600">{formatCurrency(couponDiscount)}</span> on this order!
                        </p>
                    </div>
                    <button
                        onClick={handleRemoveCoupon}
                        className="text-xs font-bold text-rose-500 hover:text-rose-700 cursor-pointer"
                    >
                        Remove
                    </button>
                </div>
            ) : (
                <div className="space-y-1.5">
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Enter Code (e.g. WELCOME10)"
                            value={couponCode}
                            onChange={(e) => {
                                setCouponCode(e.target.value);
                                if (errors.coupon_code) {
                                    errors.coupon_code = null;
                                }
                            }}
                            className={`flex-1 min-w-0 bg-slate-50 border ${errors.coupon_code ? 'border-rose-500 focus:border-rose-500' : 'border-slate-200 focus:border-primary'} rounded-xl px-3 py-2 text-xs text-slate-800 font-semibold focus:outline-none focus:bg-white transition-all uppercase`}
                        />
                        <button
                            type="submit"
                            className="bg-primary hover:bg-primary/95 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm shadow-primary/10 transition-all cursor-pointer"
                        >
                            Apply
                        </button>
                    </form>
                    {errors.coupon_code && (
                        <p className="text-[11px] text-rose-500 font-semibold animate-scale-up">
                            {errors.coupon_code}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
