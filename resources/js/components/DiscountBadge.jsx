import React from 'react';
import { Zap } from 'lucide-react';

export default function DiscountBadge({ mrp, sellingPrice, showIcon = false, className = '' }) {
    const discountPercent =
        mrp && sellingPrice && mrp > sellingPrice
            ? Math.round(((mrp - sellingPrice) / mrp) * 100)
            : 0;

    if (discountPercent <= 0) return null;

    return (
        <span className={`inline-flex items-center gap-1 bg-primary text-white font-bold ${className}`}>
            {showIcon && <Zap className="h-3.5 w-3.5 fill-current" />}
            {discountPercent}% OFF
        </span>
    );
}
