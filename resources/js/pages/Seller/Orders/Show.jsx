import React, { useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import SellerLayout from '../../../layouts/SellerLayout';
import { formatCurrency, getImageUrl } from '../../../utils/helpers';
import { ArrowLeft, User, MapPin, CreditCard, BookOpen, Info } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Show({ orderItem }) {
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

    const order = orderItem.order || {};
    const customer = order.user || {};
    const address = order.shipping_address || {};
    const payment = order.payment || {};
    
    const details = orderItem.book_details || {};
    const coverImage = details.cover_image || orderItem.book?.images?.find(img => img.is_cover) || orderItem.book?.images?.[0];
    const imageUrl = getImageUrl(coverImage);

    const subtotal = orderItem.selling_price * orderItem.quantity;
    const commission = orderItem.admin_commission_amount;
    const totalEarnings = orderItem.seller_earning;

    useEffect(() => {
        if (!order?.id) return;

        // Listen for real-time order status updates via Echo
        const channel = window.Echo?.private(`order.${order.id}`);

        if (channel) {
            channel.listen('.order.status.updated', (data) => {
                toast.success(data.message || 'Order status updated!', {
                    duration: 5000,
                    style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', fontSize: '13px', padding: '12px 16px' },
                });
                router.reload();
            });

            channel.listen('.order.assigned', () => {
                router.reload();
            });
        }

        return () => {
            if (window.Echo) {
                window.Echo.leave(`order.${order.id}`);
            }
        };
    }, [order?.id]);

    return (
        <div className="space-y-6 text-slate-700">
            <Head title={`Order Item #${order.order_number} Details`} />

            {/* Back Navigation & Page Title */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 gap-4">
                <div className="space-y-1">
                    <Link
                        href={route('seller.orders.index')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Received Orders
                    </Link>
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        Order Details: <span className="font-mono text-primary">#{order.order_number}</span>
                    </h2>
                </div>
                <div className="flex items-center gap-2.5">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold capitalize ${getStatusClass(order.status)}`}>
                        {order.status}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">{formatDate(order.created_at)}</span>
                </div>
            </div>

            {/* Main Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* 1. Customer Details */}
                <div className="border border-slate-150 rounded-xl p-5 bg-white space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <User className="h-4 w-4 text-primary" />
                        Buyer Information
                    </h3>
                    <div className="text-xs space-y-2 leading-relaxed">
                        <p><span className="text-slate-400 font-bold">Name:</span> <span className="font-extrabold text-slate-800 capitalize">{customer.name || 'Unknown Buyer'}</span></p>
                        <p><span className="text-slate-400 font-bold">Email:</span> <span className="font-bold text-slate-850">{customer.email}</span></p>
                        <p><span className="text-slate-400 font-bold">Phone:</span> <span className="font-bold text-slate-850">{customer.mobile || 'N/A'}</span></p>
                    </div>
                </div>

                {/* 2. Shipping Address */}
                <div className="border border-slate-150 rounded-xl p-5 bg-white space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <MapPin className="h-4 w-4 text-primary" />
                        Shipping Address
                    </h3>
                    <div className="text-xs space-y-1.5 leading-relaxed">
                        <p className="font-extrabold text-slate-800 capitalize">{address.receiver_name || customer.name}</p>
                        <p className="text-slate-500">Phone: {address.receiver_phone || customer.mobile}</p>
                        <p className="text-slate-600 font-medium">
                            {address.address_line_1}
                            {address.address_line_2 && `, ${address.address_line_2}`}
                            <br />
                            <span className="capitalize">{address.city}, {address.state}</span> — <span className="font-mono font-bold text-slate-700">{address.pincode}</span>
                        </p>
                    </div>
                </div>

                {/* 3. Payment details */}
                <div className="border border-slate-150 rounded-xl p-5 bg-white space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <CreditCard className="h-4 w-4 text-primary" />
                        Payment Records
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

            {/* Book Item & Earnings Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Book Details (Left 8 grids) */}
                <div className="lg:col-span-8 border border-slate-150 rounded-xl bg-white p-5 space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <BookOpen className="h-4 w-4 text-primary" />
                        Book Details
                    </h3>

                    <div className="flex flex-col sm:flex-row gap-5 items-start">
                        <div className="h-28 w-20 shrink-0 rounded bg-slate-50 border border-slate-150 flex items-center justify-center overflow-hidden p-1 shadow-sm">
                            {imageUrl ? (
                                <img src={imageUrl} alt={orderItem.title} className="max-h-full max-w-full object-contain" />
                            ) : (
                                <div className="text-[10px] text-slate-400">No Cover</div>
                            )}
                        </div>
                        
                        <div className="min-w-0 flex-1 space-y-2">
                             <div>
                                <span className="inline-flex bg-slate-100 text-secondary px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider mb-1">
                                    {details.category_name || 'Book'}
                                </span>
                                <h4 className="text-base font-extrabold text-slate-800 leading-tight">{orderItem.title}</h4>
                                <p className="text-xs text-slate-450 mt-0.5">by <span className="font-semibold text-slate-700">{orderItem.author}</span></p>
                            </div>

                            <div className="grid grid-cols-2 gap-y-2 gap-x-4 pt-2 border-t border-slate-100 text-xs">
                                <div>
                                    <span className="text-slate-400 font-bold">MRP:</span>{' '}
                                    <span className="font-bold text-slate-700 line-through">{formatCurrency(orderItem.mrp)}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 font-bold">Selling Price:</span>{' '}
                                    <span className="font-extrabold text-slate-800">{formatCurrency(orderItem.selling_price)}</span>
                                </div>
                                {details.isbn && (
                                    <div className="col-span-2">
                                        <span className="text-slate-400 font-bold">ISBN:</span>{' '}
                                        <span className="font-mono font-bold text-slate-700">{details.isbn}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Book Metadata Snapshot (if any) */}
                    {(details.publisher || details.page_count || details.weight || details.dimensions) && (
                        <div className="mt-4 pt-4 border-t border-slate-100">
                            <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-2">Book Snapshot Metadata</span>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                                {details.publisher && (
                                    <div>
                                        <p className="text-slate-400 font-semibold text-[10px]">Publisher</p>
                                        <p className="font-bold text-slate-800 mt-0.5 truncate">{details.publisher}</p>
                                    </div>
                                )}
                                {details.page_count && (
                                    <div>
                                        <p className="text-slate-400 font-semibold text-[10px]">Pages</p>
                                        <p className="font-bold text-slate-800 mt-0.5">{details.page_count} pages</p>
                                    </div>
                                )}
                                {details.weight && (
                                    <div>
                                        <p className="text-slate-400 font-semibold text-[10px]">Weight</p>
                                        <p className="font-bold text-slate-800 mt-0.5">{details.weight} g</p>
                                    </div>
                                )}
                                {details.dimensions && (
                                    <div>
                                        <p className="text-slate-400 font-semibold text-[10px]">Dimensions</p>
                                        <p className="font-bold text-slate-800 mt-0.5">{details.dimensions}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Earnings & Invoice Summary (Right 4 grids) */}
                <div className="lg:col-span-4 border border-slate-150 rounded-xl bg-white p-5 space-y-4">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <Info className="h-4 w-4 text-primary" />
                        Earning Invoice Breakdown
                    </h3>

                    <div className="text-xs space-y-3 leading-relaxed">
                        <div className="flex justify-between">
                            <span className="text-slate-455 font-medium">Subtotal</span>
                            <span className="text-slate-800 font-bold">{formatCurrency(subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-455 font-medium">Admin Commission ({parseFloat(orderItem.admin_commission_percent)}%)</span>
                            <span className="text-rose-600 font-semibold">-{formatCurrency(commission)}</span>
                        </div>
                        
                        <div className="h-px bg-slate-100" />
                        
                        <div className="flex justify-between items-baseline pt-1">
                            <span className="text-sm font-extrabold text-slate-900">Net Earning ({100 - parseFloat(orderItem.admin_commission_percent)}%)</span>
                            <span className="text-lg font-black text-primary tracking-tight">{formatCurrency(totalEarnings)}</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

Show.layout = (page) => <SellerLayout children={page} />;
