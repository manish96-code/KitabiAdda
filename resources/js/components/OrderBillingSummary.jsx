import React from 'react';
import { formatCurrency } from '../utils/helpers';

export default function OrderBillingSummary({
    order = {},
    mrpTotal = 0,
    totalItems = 0,
    title = "Billing Details",
    icon = null,
    titleClassName = "text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2 font-serif",
    textClassName = "space-y-4 text-xs font-medium",
    labelClassName = "text-slate-550 font-semibold",
    priceValueClassName = "text-slate-800 font-bold",
    subtotalValueClassName = "text-slate-800 font-bold",
    subtotalBorderClassName = "border-t border-slate-100 pt-2 pb-1",
    grandTotalLabelClassName = "text-sm font-bold text-slate-905",
    grandTotalValueClassName = "text-3xl font-black text-indigo-600 tracking-tight font-serif",
    children
}) {
    const baseDiscount = parseFloat(order.discount || 0);
    const globalOfferDiscount = parseFloat(order.global_offer_discount || 0);
    const subtotalVal = parseFloat(order.subtotal || 0);

    const comboDiscount = Math.max(0, Math.round((baseDiscount - (mrpTotal - subtotalVal)) * 100) / 100);
    const mrpDiscount = Math.max(0, Math.round((mrpTotal - subtotalVal - globalOfferDiscount) * 100) / 100);

    return (
        <div className="space-y-4">
            <h3 className={titleClassName}>
                {icon}
                <span>{title}</span>
            </h3>

            <div className={textClassName}>
                <div className="flex justify-between">
                    <span className={labelClassName}>
                        Price ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                    </span>
                    <span className={priceValueClassName}>{formatCurrency(mrpTotal)}</span>
                </div>

                {mrpDiscount > 0 && (
                    <div className="flex justify-between">
                        <span className={labelClassName}>MRP Discount</span>
                        <span className="text-emerald-600 font-bold">-{formatCurrency(mrpDiscount)}</span>
                    </div>
                )}

                {globalOfferDiscount > 0 && (
                    <div className="flex justify-between">
                        <span className={labelClassName}>
                            Offer Discount {order.global_offer_name ? `(${order.global_offer_name})` : ''}
                        </span>
                        <span className="text-emerald-600 font-bold">-{formatCurrency(globalOfferDiscount)}</span>
                    </div>
                )}

                <div className={`flex justify-between ${subtotalBorderClassName}`}>
                    <span className={labelClassName}>Subtotal</span>
                    <span className={subtotalValueClassName}>{formatCurrency(order.subtotal)}</span>
                </div>

                {order.coupon_discount > 0 && (
                    <div className="flex justify-between">
                        <span className={labelClassName}>Coupon Discount ({order.coupon_code})</span>
                        <span className="text-emerald-600 font-bold">-{formatCurrency(order.coupon_discount)}</span>
                    </div>
                )}

                {comboDiscount > 0 && (
                    <div className="flex justify-between">
                        <span className={labelClassName}>Combo Discount</span>
                        <span className="text-emerald-600 font-bold">-{formatCurrency(comboDiscount)}</span>
                    </div>
                )}

                <div className="flex justify-between">
                    <span className={labelClassName}>Shipping Charges</span>
                    <span className={order.shipping > 0 ? "text-slate-800 font-bold" : "text-emerald-600 font-bold"}>
                        {order.shipping > 0 ? formatCurrency(order.shipping) : 'FREE'}
                    </span>
                </div>

                <div className="h-px bg-slate-100" />

                <div className="flex justify-between items-baseline pt-1">
                    <span className={grandTotalLabelClassName}>Grand Total</span>
                    <span className={grandTotalValueClassName}>
                        {formatCurrency(order.total)}
                    </span>
                </div>

                {children}
            </div>
        </div>
    );
}
