import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../../layouts/AdminLayout';
import { formatCurrency, getImageUrl } from '../../../utils/helpers';
import { ArrowLeft, User, MapPin, CreditCard, ShoppingBag, Store, Info, Clock } from 'lucide-react';

export default function Show({ order }) {
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'delivered':
                return 'bg-emerald-100 text-emerald-800';
            case 'cancelled':
                return 'bg-rose-100 text-rose-800';
            case 'pending':
                return 'bg-amber-100 text-amber-800';
            default:
                return 'bg-blue-100 text-blue-800';
        }
    };

    const customer = order.user || {};
    const address = order.shipping_address || {};
    const payment = order.payment || {};
    const items = order.items || [];

    // Calculate commission splits from database values
    const adminCommissionTotal = items.reduce((sum, item) => sum + parseFloat(item.admin_commission_amount || 0), 0);
    const sellerPayoutsTotal = items.reduce((sum, item) => sum + parseFloat(item.seller_earning || 0), 0);

    return (
        <div className="space-y-6 text-slate-700">
            <Head title={`Order #${order.order_number} Details`} />

            {/* Back Navigation & Page Title */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 gap-4">
                <div className="space-y-1">
                    <Link
                        href={route('admin.orders')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Orders List
                    </Link>
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        Order Details: <span className="font-mono text-indigo-650">#{order.order_number}</span>
                    </h2>
                </div>
                <div className="flex items-center gap-2.5">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold capitalize ${getStatusClass(order.status)}`}>
                        {order.status}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">{formatDate(order.created_at)}</span>
                </div>
            </div>

            {/* Grid for Customer info, Shipping address, and Payment details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                
                {/* 1. Customer Details (Who Bought) */}
                <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <User className="h-4 w-4 text-indigo-500" />
                        Customer Info (Purchaser)
                    </h3>
                    <div className="text-xs space-y-2 leading-relaxed">
                        <p><span className="text-slate-400 font-bold">Name:</span> <span className="font-extrabold text-slate-800 capitalize">{customer.name || 'Unknown User'}</span></p>
                        <p><span className="text-slate-400 font-bold">Email:</span> <span className="font-bold text-slate-850">{customer.email}</span></p>
                        <p><span className="text-slate-400 font-bold">Phone:</span> <span className="font-bold text-slate-850">{customer.mobile || 'N/A'}</span></p>
                    </div>
                </div>

                {/* 2. Shipping Address */}
                <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <MapPin className="h-4 w-4 text-indigo-500" />
                        Delivery Shipping Address
                    </h3>
                    <div className="text-xs space-y-1.5 leading-relaxed">
                        <p className="font-extrabold text-slate-800 capitalize">{address.receiver_name}</p>
                        <p className="text-slate-500">Phone: {address.receiver_phone}</p>
                        <p className="text-slate-600 font-medium">
                            {address.address_line_1}
                            {address.address_line_2 && `, ${address.address_line_2}`}
                            <br />
                            <span className="capitalize">{address.city}, {address.state}</span> — <span className="font-mono font-bold text-slate-700">{address.pincode}</span>
                        </p>
                    </div>
                </div>

                {/* 3. Payment Info */}
                <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <CreditCard className="h-4 w-4 text-indigo-500" />
                        Payment & Invoice Logs
                    </h3>
                    <div className="text-xs space-y-2.5 leading-relaxed">
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400 font-bold">Method:</span>
                            <span className="font-extrabold text-slate-800 uppercase">{payment.payment_method || 'cod'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400 font-bold">Status:</span>
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                                payment.payment_status === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
                            }`}>
                                {payment.payment_status || 'pending'}
                            </span>
                        </div>
                        {payment.transaction_id && (
                            <div className="bg-slate-50 p-2 rounded border border-slate-150 text-[10px] font-mono">
                                <p className="text-slate-400 font-semibold mb-0.5">Transaction ID:</p>
                                <p className="font-bold text-slate-700 truncate">{payment.transaction_id}</p>
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* Billing breakdown & items list details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Items and Sellers List (Left 8 grids) */}
                <div className="lg:col-span-8 border border-slate-200 rounded-xl bg-white p-5 space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <ShoppingBag className="h-4 w-4 text-indigo-500" />
                        Books Purchased & Fulfillment Sellers
                    </h3>

                    <div className="divide-y divide-slate-100 space-y-6">
                        {items.map((item, idx) => {
                            const book = item.book || {};
                            const sellerUser = book.seller || {};
                            const sellerProfile = sellerUser.seller || {};

                            const details = item.book_details || {};
                            const coverImage = details.cover_image || book.images?.find(img => img.is_cover) || book.images?.[0];
                            const imageUrl = getImageUrl(coverImage);

                            return (
                                <div key={item.id} className={`flex flex-col sm:flex-row justify-between items-start gap-4 ${idx > 0 ? 'pt-6' : ''}`}>
                                    
                                    {/* Product and book column */}
                                    <div className="flex gap-4 items-start flex-1 min-w-0">
                                        <div className="h-16 w-12 shrink-0 rounded bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-0.5">
                                            {imageUrl ? (
                                                <img src={imageUrl} alt={item.title} className="max-h-full max-w-full object-contain" />
                                            ) : (
                                                <div className="text-[9px] text-slate-400">No Image</div>
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1 space-y-1">
                                            <span className="inline-flex bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider">
                                                {details.category_name || 'Book'}
                                            </span>
                                            <p className="text-xs font-bold text-slate-800 truncate">{item.title}</p>
                                            <p className="text-[10px] text-slate-400">by {item.author}</p>
                                            
                                            <div className="flex items-center gap-3 text-[10px] text-slate-500 pt-1">
                                                <span>Price: <span className="text-slate-850 font-bold">{formatCurrency(item.selling_price)}</span></span>
                                                <span>Qty: <span className="text-slate-850 font-bold">{item.quantity}</span></span>
                                                <span>Total: <span className="text-indigo-650 font-extrabold">{formatCurrency(item.selling_price * item.quantity)}</span></span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Seller Info column (Who Sold It & Bank Transfer details) */}
                                    <div className="w-full sm:w-64 bg-slate-50/50 border border-slate-150 p-3.5 rounded-xl text-[10px] text-slate-600 leading-normal space-y-2">
                                        <div className="flex items-center gap-1.5 text-[10px] text-slate-800 font-extrabold uppercase tracking-wider mb-1 border-b border-slate-200/50 pb-1">
                                            <Store className="h-3.5 w-3.5 text-indigo-500" />
                                            <span>Seller Details</span>
                                        </div>
                                        <p><span className="text-slate-450 font-bold">Shop Name:</span> <span className="font-extrabold text-slate-800 capitalize">{sellerProfile.shop_name || 'Individual Seller'}</span></p>
                                        <p><span className="text-slate-455 font-bold">Owner Name:</span> <span className="font-bold text-slate-800 capitalize">{sellerUser.name || 'N/A'}</span></p>
                                        <p><span className="text-slate-455 font-bold">Contact:</span> <span className="font-bold text-slate-800">{sellerUser.mobile || 'N/A'}</span></p>
                                        
                                        {/* Payout Earning Specific to this book item */}
                                        <div className="bg-indigo-50/50 border border-indigo-100 p-2 rounded-lg text-slate-700 mt-2 space-y-1">
                                            <div className="flex justify-between items-center">
                                                <span className="font-bold text-indigo-650">Net Payout ({100 - parseFloat(item.admin_commission_percent)}%):</span>
                                                <span className="font-black text-indigo-850 text-xs">{formatCurrency(item.seller_earning)}</span>
                                            </div>
                                            <p className="text-[8px] text-slate-400 font-semibold leading-none">(Commission cut: {formatCurrency(item.admin_commission_amount)})</p>
                                        </div>

                                        {/* Seller's registered Bank Details */}
                                        {sellerProfile.bank_account ? (
                                            <div className="bg-white border border-slate-200 p-2.5 rounded-lg text-[9px] text-slate-650 leading-tight space-y-1">
                                                <p className="font-extrabold text-slate-700 uppercase tracking-wider text-[8px] border-b border-slate-100 pb-0.5">Bank Payout Info</p>
                                                <p><span className="text-slate-400 font-semibold">Bank Name:</span> <span className="font-bold text-slate-800">{sellerProfile.bank_name}</span></p>
                                                <p><span className="text-slate-400 font-semibold">A/C Holder:</span> <span className="font-bold text-slate-800 capitalize">{sellerProfile.account_holder_name || sellerUser.name}</span></p>
                                                <p><span className="text-slate-400 font-semibold">A/C No:</span> <span className="font-mono font-bold text-slate-800">{sellerProfile.bank_account}</span></p>
                                                <p><span className="text-slate-400 font-semibold">IFSC Code:</span> <span className="font-mono font-bold text-slate-850">{sellerProfile.ifsc_code}</span></p>
                                            </div>
                                        ) : (
                                            <div className="bg-amber-50 text-amber-700 border border-amber-100 p-2 rounded-lg text-[8px] font-semibold text-center">
                                                Bank Details Not Updated by Seller
                                            </div>
                                        )}
                                    </div>

                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Billing Summary (Right 4 grids) */}
                <div className="lg:col-span-4 border border-slate-200 rounded-xl bg-white p-5 space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <Info className="h-4 w-4 text-indigo-500" />
                        Billing Breakdown summary
                    </h3>

                    <div className="text-xs space-y-3 leading-relaxed">
                        <div className="flex justify-between">
                            <span className="text-slate-450 font-medium">Subtotal</span>
                            <span className="text-slate-850 font-bold">{formatCurrency(order.subtotal)}</span>
                        </div>
                        {order.discount > 0 && (
                            <div className="flex justify-between">
                                <span className="text-slate-450 font-medium">MRP Discount</span>
                                <span className="text-emerald-600 font-bold">-{formatCurrency(order.discount)}</span>
                            </div>
                        )}
                        {order.coupon_discount > 0 && (
                            <div className="flex justify-between">
                                <span className="text-slate-450 font-medium">Coupon Discount ({order.coupon_code})</span>
                                <span className="text-emerald-600 font-bold">-{formatCurrency(order.coupon_discount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between">
                            <span className="text-slate-450 font-medium">Shipping Charges</span>
                            <span className={`font-bold ${order.shipping == 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                                {order.shipping == 0 ? 'FREE' : formatCurrency(order.shipping)}
                            </span>
                        </div>
                        
                        <div className="h-px bg-slate-100" />
                        
                        <div className="flex justify-between items-baseline pt-1">
                            <span className="text-sm font-extrabold text-slate-900">Grand Total</span>
                            <span className="text-lg font-black text-indigo-650 tracking-tight">{formatCurrency(order.total)}</span>
                        </div>

                        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-[10px]">
                            <p className="font-extrabold text-slate-450 uppercase tracking-wider text-[9px] mb-1">Commission Split (30% / 70%)</p>
                            <div className="flex justify-between text-slate-600">
                                <span className="font-medium">Admin Earnings (30% Commission):</span>
                                <span className="font-bold text-slate-800">{formatCurrency(adminCommissionTotal)}</span>
                            </div>
                            <div className="flex justify-between text-slate-600">
                                <span className="font-medium">Seller Net Payouts (70%):</span>
                                <span className="font-bold text-slate-800">{formatCurrency(sellerPayoutsTotal)}</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

        </div>
    );
}

Show.layout = (page) => <AdminLayout children={page} />;
