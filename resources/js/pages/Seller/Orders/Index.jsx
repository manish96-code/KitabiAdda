import React from 'react';
import { Head } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import PageHeader from '@/components/PageHeader';
import { ShoppingBag } from 'lucide-react';
import { formatCurrency, getImageUrl } from '@/utils/helpers';

export default function Index({ orderItems = [] }) {
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    // Calculate basic totals
    const totalOrders = orderItems.length;
    const totalEarnings = orderItems.reduce((sum, item) => sum + parseFloat(item.seller_earning || 0), 0);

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

    return (
        <div className="space-y-4 text-slate-700 animate-fade-in">
            <Head title="Orders Received" />

            <PageHeader
                title="Orders Received"
                subtitle="List of all purchase orders for your listed books."
                icon={ShoppingBag}
                iconBg="bg-primary/10"
                iconColor="text-primary"
                actions={
                    orderItems.length > 0 && (
                        <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                            <div>Orders: <span className="text-slate-950 font-bold">{totalOrders}</span></div>
                            <div className="h-3 w-px bg-slate-200" />
                            <div>Total Earnings: <span className="text-primary font-bold">{formatCurrency(totalEarnings)}</span></div>
                        </div>
                    )
                }
            />

            {/* Simple Orders Table */}
            {orderItems.length > 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                    <th className="px-4 py-2.5">Order / Date</th>
                                    <th className="px-4 py-2.5">Book Details</th>
                                    <th className="px-4 py-2.5 text-center">Qty</th>
                                    <th className="px-4 py-2.5">Earning</th>
                                    <th className="px-4 py-2.5">Customer Details</th>
                                    <th className="px-4 py-2.5 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-slate-700">
                                {orderItems.map((item) => {
                                    const order = item.order || {};
                                    const address = order.shipping_address || {};
                                    const payment = order.payment || {};
                                    const coverImage = item.book_details?.cover_image || item.book?.images?.find(img => img.is_cover) || item.book?.images?.[0];
                                    const imageUrl = getImageUrl(coverImage);

                                    return (
                                        <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                            {/* Order Ref & Date */}
                                            <td className="px-4 py-2.5">
                                                <p className="font-mono font-bold text-slate-800 uppercase">{order.order_number}</p>
                                                <p className="text-[10px] text-slate-450 mt-0.5">{formatDate(order.created_at)}</p>
                                            </td>

                                            {/* Book Details */}
                                            <td className="px-4 py-2.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-12 w-9 shrink-0 rounded bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-0.5">
                                                        {imageUrl ? (
                                                            <img src={imageUrl} alt={item.title} className="max-h-full max-w-full object-contain" />
                                                        ) : (
                                                            <div className="w-full h-full bg-slate-100 flex items-center justify-center text-[8px] text-slate-400">No Img</div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-slate-800 truncate max-w-[180px]">{item.title}</p>
                                                        <p className="text-[10px] text-slate-400 truncate max-w-[180px]">by {item.author}</p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Qty */}
                                            <td className="px-4 py-2.5 text-center font-bold text-slate-800">
                                                {item.quantity}
                                            </td>

                                            {/* Total Earning */}
                                            <td className="px-4 py-2.5">
                                                <p className="font-bold text-slate-900">
                                                    {formatCurrency(item.seller_earning)}
                                                </p>
                                                <p className="text-[9px] text-slate-400 font-semibold mt-0.5">
                                                    ({100 - parseFloat(item.admin_commission_percent)}% Net Earning)
                                                </p>
                                            </td>

                                            {/* Customer & Address */}
                                            <td className="px-4 py-2.5 text-[11px] leading-normal max-w-[200px]">
                                                <p className="font-bold text-slate-800 capitalize">{address.receiver_name || order.user?.name}</p>
                                                <p className="text-slate-455 text-[10px]">{address.receiver_phone || order.user?.mobile}</p>
                                                <p className="text-slate-500 truncate mt-0.5" title={`${address.address_line_1}, ${address.city}`}>
                                                    {address.address_line_1}, {address.city}
                                                </p>
                                            </td>

                                            {/* Order Status */}
                                            <td className="px-4 py-2.5 text-center">
                                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold capitalize ${getStatusClass(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* Simple Empty State */
                <div className="border border-dashed border-slate-200 rounded-xl p-12 text-center bg-white space-y-3">
                    <p className="text-sm font-bold text-slate-700">No orders received yet</p>
                    <p className="text-xs text-slate-400">When customers buy your books, orders will show up here.</p>
                </div>
            )}
        </div>
    );
}

Index.layout = (page) => <SellerLayout children={page} noCard={true} />;


