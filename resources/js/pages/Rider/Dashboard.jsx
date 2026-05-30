import React from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import RiderLayout from '@/layouts/RiderLayout';
import { 
    Bike, 
    Package, 
    Wallet, 
    Clock, 
    TrendingUp, 
    MapPin, 
    Check, 
    X,
    User,
    CreditCard,
    AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

function Dashboard() {
    const { rider, orders = [] } = usePage().props;

    // Filter orders based on rider status and general order status
    const pendingRequests = orders.filter(o => o.rider_status === 'pending');
    
    const activeDeliveries = orders.filter(o => 
        o.rider_status === 'accepted' && 
        o.status !== 'delivered' && 
        o.status !== 'cancelled' &&
        o.status !== 'returned'
    );

    const completedDeliveries = orders.filter(o => 
        o.rider_status === 'accepted' && 
        o.status === 'delivered'
    );

    // --- Action Handlers ---
    const handleAcceptRequest = (orderId) => {
        router.post(route('rider.orders.accept', orderId), {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('You have accepted the delivery request!');
            },
            onError: () => {
                toast.error('Failed to accept delivery request.');
            }
        });
    };

    const handleRejectRequest = (orderId) => {
        router.post(route('rider.orders.reject', orderId), {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Delivery request declined.');
            },
            onError: () => {
                toast.error('Failed to decline request.');
            }
        });
    };

    // Calculate dynamic stats
    const totalDeliveriesCount = completedDeliveries.length;
    const activeDeliveriesCount = activeDeliveries.length;
    const totalEarningsAmount = totalDeliveriesCount * 50; // Flat ₹50 per delivery incentive

    const statsCards = [
        {
            title: 'Total Deliveries',
            value: totalDeliveriesCount.toString(),
            icon: Package,
            color: 'from-orange-500 to-orange-600',
            shadowColor: 'shadow-orange-500/15',
            description: 'Completed runs'
        },
        {
            title: 'Total Earnings',
            value: `₹${totalEarningsAmount}`,
            icon: Wallet,
            color: 'from-emerald-500 to-emerald-600',
            shadowColor: 'shadow-emerald-500/15',
            description: '₹50 incentive per order'
        },
        {
            title: 'Active Runs',
            value: activeDeliveriesCount.toString(),
            icon: Bike,
            color: 'from-blue-500 to-blue-600',
            shadowColor: 'shadow-blue-500/15',
            description: 'Deliveries in progress'
        },
        {
            title: 'Avg Delivery Time',
            value: totalDeliveriesCount > 0 ? '28 min' : '0 min',
            icon: Clock,
            color: 'from-violet-500 to-violet-600',
            shadowColor: 'shadow-violet-500/15',
            description: 'Average completion time'
        },
    ];

    const getStatusBadgeClass = (status) => {
        switch(status) {
            case 'pending': return 'bg-amber-50 text-amber-700 border border-amber-100';
            case 'processing': return 'bg-blue-50 text-blue-700 border border-blue-100';
            case 'shipped': return 'bg-purple-50 text-purple-700 border border-purple-100';
            case 'delivered': return 'bg-emerald-50 text-emerald-700 border border-emerald-100';
            default: return 'bg-slate-50 text-slate-700 border border-slate-100';
        }
    };

    return (
        <>
            <Head title="Rider Dashboard" />

            {/* Page Header */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                        Rider Dashboard
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        Track your deliveries, earnings, and delivery route requests.
                    </p>
                </div>

                {rider && (
                    <div>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                            rider.status === 'approved' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                : rider.status === 'pending'
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                    : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                            <span className={`h-2 w-2 rounded-full ${
                                rider.status === 'approved' ? 'bg-emerald-500 animate-pulse' : rider.status === 'pending' ? 'bg-amber-500' : 'bg-red-500'
                            }`} />
                            Rider Account: {rider.status.charAt(0).toUpperCase() + rider.status.slice(1)}
                        </span>
                    </div>
                )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {statsCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.title}
                            className={`relative overflow-hidden rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-sm hover:-translate-y-0.5`}
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                        {card.title}
                                    </p>
                                    <p className="text-2xl font-extrabold text-slate-900 tracking-tight">
                                        {card.value}
                                    </p>
                                    <p className="text-[10px] text-slate-400 mt-1 font-medium">
                                        {card.description}
                                    </p>
                                </div>
                                <div className={`rounded-lg bg-gradient-to-tr ${card.color} p-2.5 text-white shadow-md ${card.shadowColor}`}>
                                    <Icon className="h-5 w-5" />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="space-y-8">
                {/* ─── SECTION 1: NEW DELIVERY REQUESTS ─── */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                        <AlertCircle className="h-4.5 w-4.5 text-amber-500" />
                        New Delivery Requests ({pendingRequests.length})
                    </h3>

                    {pendingRequests.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {pendingRequests.map((order) => {
                                const address = order.shipping_address || {};
                                return (
                                    <div key={order.id} className="border border-slate-200 hover:border-orange-200 rounded-xl p-4 bg-slate-50/30 hover:bg-orange-50/5/10 transition-all duration-200 space-y-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <span className="font-mono text-xs font-black text-slate-800 uppercase">
                                                    #{order.order_number}
                                                </span>
                                                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                                                    Assigned to you
                                                </p>
                                            </div>
                                            <span className={`inline-flex items-center rounded px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                                                order.payment?.payment_method === 'online' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                                            }`}>
                                                {order.payment?.payment_method === 'online' ? 'Prepaid (Online)' : 'Pay on Delivery (COD)'}
                                            </span>
                                        </div>

                                        <div className="text-[11px] space-y-2 text-slate-600">
                                            <div className="flex items-start gap-1.5">
                                                <User className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="font-bold text-slate-700 capitalize">{address.receiver_name || address.name || 'Customer'}</span>
                                                    <span className="text-slate-400 ml-1.5">({address.receiver_phone || address.phone || 'N/A'})</span>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-1.5">
                                                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                                                <p className="capitalize">
                                                    {address.address_line_1 || address.address || '—'}
                                                    {address.address_line_2 && `, ${address.address_line_2}`}
                                                    <br />
                                                    <span className="font-bold">{address.city}, {address.state} - {address.pincode}</span>
                                                </p>
                                            </div>
                                            <div className="flex justify-between items-center bg-white border border-slate-100 p-2 rounded-lg mt-2">
                                                <span className="font-bold text-slate-450 uppercase text-[9px] tracking-wider">Amount to collect:</span>
                                                <span className="font-extrabold text-xs text-orange-600">₹{order.total}</span>
                                            </div>
                                        </div>

                                        <div className="flex gap-2 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => handleAcceptRequest(order.id)}
                                                className="flex-1 flex h-8 items-center justify-center gap-1.5 rounded-lg bg-orange-500 text-xs font-bold text-white shadow-sm hover:bg-orange-600 transition-colors cursor-pointer"
                                            >
                                                <Check className="h-3.5 w-3.5" />
                                                <span>Accept Run</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRejectRequest(order.id)}
                                                className="flex h-8 px-3 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors cursor-pointer"
                                            >
                                                <X className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-8 text-center bg-slate-50/50 border border-dashed border-slate-200 rounded-xl">
                            <Bike className="h-8 w-8 text-slate-350 mb-2" />
                            <p className="text-xs font-bold text-slate-500">No new delivery requests</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">When the administrator assigns you deliveries, they'll show up here.</p>
                        </div>
                    )}
                </div>

                {/* ─── SECTION 2: ACTIVE RUNS IN PROGRESS ─── */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                        <Bike className="h-4.5 w-4.5 text-blue-500 animate-pulse" />
                        My Active Deliveries ({activeDeliveries.length})
                    </h3>

                    {activeDeliveries.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {activeDeliveries.map((order) => {
                                const address = order.shipping_address || {};
                                return (
                                    <div key={order.id} className="border border-slate-200 rounded-xl p-4 bg-white shadow-xs space-y-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <span className="font-mono text-xs font-black text-slate-850 uppercase">
                                                    #{order.order_number}
                                                </span>
                                                <span className={`inline-flex items-center gap-1 ml-2 px-2 py-0.5 rounded text-[8px] font-black uppercase ${getStatusBadgeClass(order.status)}`}>
                                                    Status: {order.status}
                                                </span>
                                            </div>
                                            <span className="text-[10px] text-emerald-600 font-extrabold bg-emerald-50 px-2 py-0.5 rounded">
                                                Accepted Run
                                            </span>
                                        </div>

                                        <div className="text-[11px] space-y-2 text-slate-600">
                                            <div className="flex items-start gap-1.5">
                                                <User className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="font-bold text-slate-700 capitalize">{address.receiver_name || address.name}</span>
                                                    <span className="text-slate-400 ml-1.5">({address.receiver_phone || address.phone})</span>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-1.5">
                                                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                                                <p className="capitalize">
                                                    {address.address_line_1 || address.address || '—'}
                                                    <br />
                                                    <span className="font-bold">{address.city}, {address.state} - {address.pincode}</span>
                                                </p>
                                            </div>
                                            <div className="flex justify-between items-center bg-slate-50 border border-slate-100 p-2 rounded-lg mt-2">
                                                <span className="font-bold text-slate-450 uppercase text-[9px] tracking-wider">Amount to collect:</span>
                                                <span className="font-black text-xs text-slate-800">₹{order.total}</span>
                                            </div>
                                        </div>

                                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-medium">
                                            <span>Assigned: {new Date(order.updated_at).toLocaleDateString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                                            <span className="text-primary font-bold">Contact Customer to Deliver</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-8 text-center bg-slate-50/50 border border-dashed border-slate-200 rounded-xl">
                            <Package className="h-8 w-8 text-slate-350 mb-2" />
                            <p className="text-xs font-bold text-slate-500">No active runs in progress</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">Accepted delivery assignments will show up here to guide your route.</p>
                        </div>
                    )}
                </div>

                {/* ─── SECTION 3: COMPLETED DELIVERIES HISTORY ─── */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                        <Check className="h-4.5 w-4.5 text-emerald-500" />
                        Completed Runs History ({completedDeliveries.length})
                    </h3>

                    {completedDeliveries.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                                        <th className="p-3">Order ID</th>
                                        <th className="p-3">Customer</th>
                                        <th className="p-3">Location</th>
                                        <th className="p-3">Amount</th>
                                        <th className="p-3 text-right">Payout Earned</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-slate-650">
                                    {completedDeliveries.map((order) => {
                                        const address = order.shipping_address || {};
                                        return (
                                            <tr key={order.id} className="hover:bg-slate-50/40 transition-colors">
                                                <td className="p-3 font-mono font-bold text-slate-800 uppercase">
                                                    #{order.order_number}
                                                </td>
                                                <td className="p-3 font-semibold text-slate-700 capitalize">
                                                    {address.receiver_name || address.name}
                                                </td>
                                                <td className="p-3 capitalize">
                                                    {address.city}, {address.state}
                                                </td>
                                                <td className="p-3 font-semibold text-slate-800">
                                                    ₹{order.total}
                                                </td>
                                                <td className="p-3 text-right font-extrabold text-emerald-600">
                                                    +₹50.00
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-6 text-slate-400 text-xs">
                            No completed delivery records found in this portal.
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

Dashboard.layout = page => <RiderLayout>{page}</RiderLayout>;

export default Dashboard;
