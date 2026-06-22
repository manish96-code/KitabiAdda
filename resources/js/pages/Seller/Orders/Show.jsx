import React, { useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import PageHeader from '@/components/PageHeader';
import { formatCurrency, getImageUrl } from '@/utils/helpers';
import { ArrowLeft, BookOpen, Info } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Show({ orderItem, orderItems = [] }) {
    const handleRequestPayout = (id) => {
        router.post(route('seller.orders.requestPayout', id), {}, {
            preserveScroll: true,
        });
    };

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
    
    const itemsList = orderItems.length > 0 ? orderItems : [orderItem];
    const subtotal = itemsList.reduce((sum, item) => sum + (parseFloat(item.selling_price || 0) * parseInt(item.quantity || 0, 10)), 0);
    const commission = itemsList.reduce((sum, item) => sum + parseFloat(item.admin_commission_amount || 0), 0);
    const totalEarnings = itemsList.reduce((sum, item) => sum + parseFloat(item.seller_earning || 0), 0);

    useEffect(() => {
        if (!order?.id) return;

        // Listen for real-time order status updates via Echo
        const channel = window.Echo?.private(`order.${order.id}`);

        if (channel) {
            channel.listen('.order.status.updated', (data) => {
                toast.success(data.seller_message || data.message || 'Order status updated!', {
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
        <div className="space-y-4 text-slate-700 animate-fade-in">
            <Head title={`Order Item #${order.order_number} Details`} />

            <PageHeader
                title={<span>Order Details: <span className="font-mono text-primary">#{order.order_number}</span></span>}
                subtitle={
                    <Link
                        href={route('seller.orders.index')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-450 hover:text-primary transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Received Orders
                    </Link>
                }
                border={true}
                actions={
                    <div className="flex items-center gap-2.5">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold capitalize ${getStatusClass(order.status)}`}>
                            {order.status}
                        </span>
                        <span className="text-xs text-slate-400 font-semibold">{formatDate(order.created_at)}</span>
                    </div>
                }
            />



            {/* Book Item & Earnings Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Book Details (Left 8 grids) */}
                <div className="lg:col-span-8 space-y-4">
                    {itemsList.map((item, idx) => {
                        const details = item.book_details || {};
                        const imageUrl = getImageUrl(details.cover_image);

                        return (
                            <div key={item.id} className="border border-slate-150 rounded-lg bg-white p-5 space-y-4">
                                <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                                    <BookOpen className="h-4 w-4 text-primary" />
                                    Book Details {itemsList.length > 1 ? `#${idx + 1}` : ''}
                                </h3>

                                <div className="flex flex-col sm:flex-row gap-5 items-start">
                                    <div className="h-28 w-20 shrink-0 rounded bg-slate-50 border border-slate-150 flex items-center justify-center overflow-hidden p-1">
                                        {imageUrl ? (
                                            <img src={imageUrl} alt={item.title} className="max-h-full max-w-full object-contain" />
                                        ) : (
                                            <div className="text-[10px] text-slate-400">No Cover</div>
                                        )}
                                    </div>
                                    
                                    <div className="min-w-0 flex-1 space-y-2">
                                         <div>
                                            <span className="inline-flex bg-slate-100 text-secondary px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider mb-1">
                                                {details.category_name || 'Book'}
                                            </span>
                                            <h4 className="text-base font-semibold text-slate-800 leading-tight">
                                                {item.book ? (
                                                    <Link 
                                                        href={route('seller.books.show', { id: item.book_id })}
                                                        className="hover:underline transition-all"
                                                    >
                                                        {item.title}
                                                    </Link>
                                                ) : (
                                                    <span className="flex items-center gap-1.5 flex-wrap">
                                                        <span>{item.title}</span>
                                                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-rose-50 text-rose-600 border border-rose-100/50">
                                                            Not Found
                                                        </span>
                                                    </span>
                                                )}
                                            </h4>
                                            <p className="text-xs text-slate-455 mt-0.5">by <span className="font-semibold text-slate-700">{item.author}</span></p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-y-2 gap-x-4 pt-2 border-t border-slate-100 text-xs">
                                            <div>
                                                <span className="text-slate-400 font-bold">MRP:</span>{' '}
                                                <span className="font-bold text-slate-700 line-through">{formatCurrency(item.mrp)}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-450 font-bold">Selling Price:</span>{' '}
                                                <span className="font-extrabold text-slate-850">{formatCurrency(item.selling_price)}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 font-bold">Quantity:</span>{' '}
                                                <span className="font-extrabold text-slate-800">{item.quantity}</span>
                                            </div>
                                            {details.isbn_13 || details.isbn_10 ? (
                                                <div>
                                                    <span className="text-slate-400 font-bold">ISBN:</span>{' '}
                                                    <span className="font-mono font-bold text-slate-700">{details.isbn_13 || details.isbn_10}</span>
                                                </div>
                                            ) : null}
                                        </div>

                                        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 p-2.5 rounded-lg text-xs">
                                            <div>
                                                <span className="text-slate-500 font-bold">Net Earning:</span>{' '}
                                                <span className="font-black text-primary text-sm">{formatCurrency(item.seller_earning)}</span>
                                                <span className="text-[9px] text-slate-400 block leading-none">(Commission cut: {formatCurrency(item.admin_commission_amount)})</span>
                                            </div>
                                            
                                            <div className="flex items-center gap-2">
                                                {/* Payout Status Badge / Direct Action */}
                                                {item.payout_status === 'paid' ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                        Payout Completed (Paid)
                                                    </span>
                                                ) : item.payout_status === 'requested' ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase bg-amber-50 text-amber-700 border border-amber-100 animate-pulse">
                                                        Payout Processing (Requested)
                                                    </span>
                                                ) : order.status === 'delivered' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRequestPayout(item.id)}
                                                        className="inline-flex h-7 px-3 items-center justify-center rounded-lg bg-primary hover:bg-primary/95 text-white text-[10px] font-extrabold hover:shadow transition-all cursor-pointer"
                                                    >
                                                        Request Payout
                                                    </button>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-slate-100 text-slate-500 border border-slate-200" title="Order must be delivered before requesting payment.">
                                                        Awaiting Delivery 🔒
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Earnings & Invoice Summary (Right 4 grids) */}
                <div className="lg:col-span-4 border border-slate-150 rounded-lg bg-white p-5 space-y-4">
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

Show.layout = (page) => <SellerLayout children={page} noCard={true} />;
