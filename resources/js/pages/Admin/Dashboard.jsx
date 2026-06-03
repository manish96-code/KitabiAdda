import React from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import PageHeader from '@/components/PageHeader';
import ViewButton from '@/components/ViewButton';
import { Link } from '@inertiajs/react';
import { 
    BookOpen, 
    Users, 
    Clock, 
    ArrowUpRight,
    ArrowRight,
    ShoppingBag,
} from 'lucide-react';

const Dashboard = ({ dbStats, recentOrders = [] }) => {
    // --- Overview stats configuration ---
    const stats = [
        {
            name: 'Total Active Books',
            value: dbStats?.totalBooks !== undefined ? String(dbStats.totalBooks) : '0',
            change: 'Listed on platform',
            isPositive: true,
            icon: BookOpen,
            colorClass: 'bg-primary/10 text-primary ring-primary/10',
        },
        {
            name: 'Verified Sellers',
            value: dbStats?.verifiedSellers !== undefined ? String(dbStats.verifiedSellers) : '0',
            change: dbStats?.totalSellers !== undefined ? `${dbStats.totalSellers} total registered` : 'Total registered',
            isPositive: true,
            icon: Users,
            colorClass: 'bg-emerald-50 text-emerald-600 ring-emerald-500/10',
        },
        {
            name: 'Registered Customers',
            value: dbStats?.totalCustomers !== undefined ? String(dbStats.totalCustomers) : '0',
            change: 'Active on portal',
            isPositive: true,
            icon: Users,
            colorClass: 'bg-rose-50 text-rose-600 ring-rose-500/10',
        },
        {
            name: 'Pending Seller Audits',
            value: dbStats?.pendingSellers !== undefined ? `${dbStats.pendingSellers} Accounts` : '0 Accounts',
            change: 'Requires manual review',
            isPositive: null,
            icon: Clock,
            colorClass: 'bg-amber-50 text-amber-600 ring-amber-500/10',
        },
    ];

    const statusColors = {
        pending: 'bg-amber-50 text-amber-700 border-amber-100',
        confirmed: 'bg-blue-50 text-blue-700 border-blue-100',
        processing: 'bg-indigo-50 text-indigo-700 border-indigo-100',
        shipped: 'bg-purple-50 text-purple-700 border-purple-100',
        delivered: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        cancelled: 'bg-rose-50 text-rose-700 border-rose-100',
    };

    return (
        <div className="space-y-4 animate-fade-in">
            {/* ─── TITLE HEADER ─── */}
            <PageHeader
                title="Dashboard Overview"
                subtitle="Real-time analytics, verified seller listings, and recent system operations."
            />

            {/* ─── STATS CARDS GRID ─── */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                        <div 
                            key={idx} 
                            className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-slate-350"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-slate-400">
                                    {item.name}
                                </span>
                                <div className={`rounded-lg p-2 ring-1 ${item.colorClass}`}>
                                    <Icon className="h-4.5 w-4.5" />
                                </div>
                            </div>
                            
                            <div className="mt-3">
                                <h3 className="text-lg font-bold tracking-tight text-slate-800">
                                    {item.value}
                                </h3>
                                <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold">
                                    {item.isPositive === true && (
                                        <span className="text-emerald-600 flex items-center">
                                            <ArrowUpRight className="h-3 w-3" />
                                            {item.change}
                                        </span>
                                    )}
                                    {item.isPositive === false && (
                                        <span className="text-rose-500">{item.change}</span>
                                    )}
                                    {item.isPositive === null && (
                                        <span className="text-slate-500">
                                            {item.change}
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ─── RECENT ORDERS ─── */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-2">
                        <ShoppingBag className="h-4 w-4 text-slate-500" />
                        <div>
                            <h3 className="text-xs font-bold text-slate-800">Recent Orders</h3>
                            <p className="text-[9px] text-slate-400 mt-0.5">Latest 10 orders placed on the platform</p>
                        </div>
                    </div>
                    <Link
                        href={route('admin.orders')}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:opacity-85 transition-colors"
                    >
                        View All
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/20 text-[9px] font-bold text-slate-400 capitalize">
                                <th className="px-4 py-2">Order ID</th>
                                <th className="px-4 py-2">Customer</th>
                                <th className="px-4 py-2">Total</th>
                                <th className="px-4 py-2">Payment</th>
                                <th className="px-4 py-2">Status</th>
                                <th className="px-4 py-2">Date</th>
                                <th className="px-4 py-2 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                            {recentOrders.length > 0 ? (
                                recentOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="px-4 py-2.5 font-mono text-[11px] font-bold text-slate-700">
                                            #{order.order_number}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <p className="font-semibold text-slate-700">
                                                {order.user?.name || 'Unknown'}
                                            </p>
                                        </td>
                                        <td className="px-4 py-2.5 font-semibold text-slate-800">
                                            ₹{Number(order.total || 0).toLocaleString('en-IN')}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold capitalize border ${
                                                order.payment?.payment_status === 'success'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                    : 'bg-amber-50 text-amber-700 border-amber-100'
                                            }`}>
                                                {order.payment?.payment_status || 'N/A'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold capitalize border ${
                                                statusColors[order.status] || 'bg-slate-50 text-slate-600 border-slate-200'
                                            }`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2.5 text-[10px] text-slate-400">
                                            {new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="px-4 py-2.5 text-right">
                                            <ViewButton href={route('admin.orders.show', order.id)} />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="px-4 py-8 text-center text-slate-400">
                                        No orders found yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

Dashboard.layout = (page) => <AdminLayout children={page} noCard={true} />;

export default Dashboard;

