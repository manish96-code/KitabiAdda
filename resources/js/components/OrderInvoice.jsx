import React from 'react';
import { BookOpen, Printer, Download, Mail, Globe, Phone } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

export default function OrderInvoice({ order = {} }) {
    const items = order.items || [];
    const payment = order.payment || {};
    const address = order.shipping_address || {};
    const customer = order.user || {};

    const mrpTotal = items.reduce((sum, item) => sum + parseFloat(item.mrp || item.selling_price) * item.quantity, 0) || 0;
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0) || 0;

    const baseDiscount = parseFloat(order.discount || 0);
    const globalOfferDiscount = parseFloat(order.global_offer_discount || 0);
    const subtotalVal = parseFloat(order.subtotal || 0);

    const comboDiscount = Math.max(0, Math.round((baseDiscount - (mrpTotal - subtotalVal)) * 100) / 100);
    const mrpDiscount = Math.max(0, Math.round((mrpTotal - subtotalVal - globalOfferDiscount) * 100) / 100);

    const isPaid = payment.payment_status === 'success';

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    return (
        <div className="min-h-screen bg-slate-50 py-10 print:py-0 print:bg-white printable-invoice-wrapper">
            {/* Top Action Buttons (Hidden on Print) */}
            <div className="max-w-4xl mx-auto mb-6 flex justify-end gap-3 px-4 print:hidden no-print">
                <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-sm"
                >
                    <Printer className="h-4 w-4" />
                    <span>Print Invoice</span>
                </button>
                {/* <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 transition-colors cursor-pointer shadow-sm"
                >
                    <Download className="h-4 w-4" />
                    <span>Download PDF</span>
                </button> */}
            </div>

            {/* Invoice Document Body */}
            <div className="max-w-4xl mx-auto bg-white p-12 print:p-0 shadow-md border border-slate-100 print:border-none print:shadow-none rounded-lg relative overflow-hidden printable-invoice-container">
                {/* PAID Watermark */}
                {isPaid && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0">
                        <span className="text-[140px] font-black tracking-widest text-slate-400/10 uppercase rotate-[-25deg]">
                            PAID
                        </span>
                    </div>
                )}

                <div className="relative z-10 space-y-8">
                    {/* Header Row */}
                    <div className="flex justify-between items-start">
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-2.5">
                                <div className="h-9 w-9 bg-slate-900 rounded-lg flex items-center justify-center text-white">
                                    <BookOpen className="h-5 w-5" />
                                </div>
                                <span className="text-xl font-bold tracking-tight text-slate-900 font-serif">KitabiAdda</span>
                            </div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Premium Book Marketplace</p>
                        </div>
                        <div className="text-right space-y-1">
                            <h1 className="text-2xl font-black text-slate-900 tracking-tight font-serif uppercase">Invoice</h1>
                            <p className="text-xs font-mono font-bold text-indigo-650">#INV-{order.order_number}</p>
                        </div>
                    </div>

                    <hr className="border-slate-100" />

                    {/* Metadata Box */}
                    <div className="grid grid-cols-3 gap-6 bg-slate-50/50 rounded-xl p-5 text-xs border border-slate-100">
                        <div>
                            <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Invoice Date</p>
                            <p className="text-slate-800 font-bold">{formatDate(order.created_at)}</p>
                        </div>
                        <div>
                            <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Order ID</p>
                            <p className="text-slate-800 font-mono font-bold">#OR{order.order_number}</p>
                        </div>
                        <div>
                            <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Payment Method</p>
                            <p className="text-slate-800 font-bold capitalize">
                                {payment.payment_method === 'online' ? 'Online Payment' : 'Cash On Delivery'}
                            </p>
                        </div>
                    </div>

                    {/* Address Box */}
                    <div className="grid grid-cols-2 gap-8 text-xs leading-relaxed">
                        <div>
                            <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1.5 mb-2.5">Billed To</h4>
                            <div className="space-y-1 font-semibold text-slate-650">
                                <p className="font-extrabold text-slate-850 capitalize">{customer.name || address.receiver_name}</p>
                                <p className="text-[11px]">{address.address_line_1}</p>
                                {address.address_line_2 && <p className="text-[11px]">{address.address_line_2}</p>}
                                <p className="capitalize text-[11px]">{address.city}, {address.state} — {address.pincode}</p>
                                <p className="text-[11px]">India</p>
                                {customer.email && <p className="text-slate-400 font-medium text-[10px] pt-1">{customer.email}</p>}
                                <p className="text-slate-400 font-medium text-[10px]">{customer.mobile || address.receiver_phone}</p>
                            </div>
                        </div>
                        <div>
                            <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1.5 mb-2.5">Shipped To</h4>
                            <div className="space-y-1 font-semibold text-slate-650">
                                <p className="font-extrabold text-slate-850 capitalize">{address.receiver_name}</p>
                                <p className="text-[11px]">{address.address_line_1}</p>
                                {address.address_line_2 && <p className="text-[11px]">{address.address_line_2}</p>}
                                <p className="capitalize text-[11px]">{address.city}, {address.state} — {address.pincode}</p>
                                <p className="text-[11px]">India</p>
                                <p className="text-slate-400 font-medium text-[10px] pt-1.5">Phone: {address.receiver_phone}</p>
                            </div>
                        </div>
                    </div>

                    {/* Table of items */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left leading-relaxed">
                            <thead>
                                <tr className="border-y border-slate-200 text-[9px] font-extrabold uppercase text-slate-400 tracking-wider">
                                    <th className="py-2.5">Item Description</th>
                                    <th className="py-2.5 text-center">Qty</th>
                                    <th className="py-2.5 text-right">Price</th>
                                    <th className="py-2.5 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-150">
                                {items.map((item) => {
                                    const details = item.book_details || {};
                                    return (
                                        <tr key={item.id}>
                                            <td className="py-3.5 space-y-0.5">
                                                <p className="font-extrabold text-slate-850">{item.title}</p>
                                                <p className="text-[10px] text-slate-400 font-semibold">
                                                    by {item.author} {details.category_name && `• ${details.category_name}`}
                                                </p>
                                            </td>
                                            <td className="py-3.5 text-center font-bold text-slate-800">{item.quantity}</td>
                                            <td className="py-3.5 text-right font-bold text-slate-800">{formatCurrency(item.selling_price)}</td>
                                            <td className="py-3.5 text-right font-black text-slate-900">{formatCurrency(item.selling_price * item.quantity)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Totals Section */}
                    <div className="flex justify-end pt-4">
                        <div className="w-64 space-y-3.5 text-xs font-semibold text-slate-650">
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-bold">MRP Total</span>
                                <span className="text-slate-800">{formatCurrency(mrpTotal)}</span>
                            </div>

                            {mrpDiscount > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-slate-400 font-bold">MRP Discount</span>
                                    <span className="text-emerald-600 font-bold">-{formatCurrency(mrpDiscount)}</span>
                                </div>
                            )}

                            {globalOfferDiscount > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-slate-400 font-bold">Offer Discount</span>
                                    <span className="text-emerald-600 font-bold">-{formatCurrency(globalOfferDiscount)}</span>
                                </div>
                            )}

                            <div className="flex justify-between border-t border-slate-100 pt-2 pb-0.5">
                                <span className="text-slate-500 font-bold">Subtotal</span>
                                <span className="text-slate-850 font-extrabold">{formatCurrency(order.subtotal)}</span>
                            </div>

                            {order.coupon_discount > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-slate-400 font-bold">Coupon ({order.coupon_code})</span>
                                    <span className="text-emerald-600 font-bold">-{formatCurrency(order.coupon_discount)}</span>
                                </div>
                            )}

                            {comboDiscount > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-slate-400 font-bold">Combo Discount</span>
                                    <span className="text-emerald-600 font-bold">-{formatCurrency(comboDiscount)}</span>
                                </div>
                            )}

                            <div className="flex justify-between">
                                <span className="text-slate-400 font-bold">Shipping</span>
                                <span className={order.shipping > 0 ? "text-slate-800 font-bold" : "text-emerald-600 font-bold"}>
                                    {order.shipping > 0 ? formatCurrency(order.shipping) : 'FREE'}
                                </span>
                            </div>

                            <div className="border-y-2 border-slate-900 py-2.5 flex justify-between items-baseline">
                                <span className="text-xs font-black uppercase tracking-wider text-slate-900">Grand Total</span>
                                <span className="text-lg font-black text-slate-900 tracking-tight">
                                    {formatCurrency(order.total)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <hr className="border-slate-100 pt-4" />

                    {/* Footer Row */}
                    <div className="grid grid-cols-2 gap-8 text-[11px] leading-relaxed text-slate-500 font-medium">
                        <div className="space-y-1.5">
                            <h4 className="font-extrabold text-slate-800 text-xs">Thank you for your patronage.</h4>
                            <p className="leading-normal max-w-xs text-[10px]">
                                Your contribution helps us keep the love for physical books alive. We hope your new additions inspire discovery and provide countless hours of intellectual enrichment.
                            </p>
                        </div>
                        <div className="text-right space-y-1.5">
                            <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">Support & Returns</h4>
                            <p className="text-[10px]">support@kitabiadda.com</p>
                            <p className="text-[10px]">1800-BOOK-ADDA</p>
                            <div className="flex justify-end gap-2 text-slate-400 pt-1.5">
                                <div className="h-5 w-5 rounded-full border border-slate-200 flex items-center justify-center">
                                    <Globe className="h-3 w-3" />
                                </div>
                                <div className="h-5 w-5 rounded-full border border-slate-200 flex items-center justify-center">
                                    <Mail className="h-3 w-3" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Final computer-generated notice */}
                    <p className="text-[9px] text-center text-slate-400 font-semibold tracking-wider uppercase pt-6">
                        This is a computer-generated invoice and does not require a physical signature.
                    </p>
                </div>
            </div>

            {/* Embedded Print Styling */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    body {
                        visibility: hidden !important;
                        background: white !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .printable-invoice-wrapper {
                        background: white !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        min-height: auto !important;
                    }
                    .printable-invoice-container {
                        visibility: visible !important;
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        border: none !important;
                        box-shadow: none !important;
                        display: block !important;
                    }
                    .printable-invoice-container * {
                        visibility: visible !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            ` }} />
        </div>
    );
}
