import React, { useState } from 'react';
import { Head, usePage, Link } from '@inertiajs/react';
import SellerLayout from '../../layouts/SellerLayout';
import { 
    TrendingUp, 
    BookOpen, 
    ShoppingBag, 
    Star, 
    Plus, 
    ArrowUpRight, 
    ArrowDownRight, 
    Calendar, 
    ChevronRight,
    AlertTriangle,
    Coins,
    Package
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Dashboard({ 
    stats = {
        total_revenue: { value: 0, change: 0, positive: true },
        books_listed: { value: 0, change: 0, positive: true },
        orders_received: { value: 0, change: 0, positive: true },
        shop_rating: { value: 4.9, count: 0 }
    },
    recent_orders = [],
    active_books = [],
    sales_chart = [],
    pending_orders_count = 0,
    seller = null
}) {
    const { auth } = usePage().props;
    const user = auth?.user;
    
    const handleQuickAction = (action) => {
        toast.success(`Action "${action}" simulated successfully.`);
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(value);
    };

    // Calculate dynamic points for the Weekly Earnings Trend SVG Chart
    const maxSales = Math.max(...(sales_chart || []).map(item => item.sales), 1000);
    const chartPoints = (sales_chart || []).map((item, idx) => {
        const x = idx * 100;
        const y = 180 - (item.sales / maxSales) * 140; // Scale between y=40 and y=180
        return { x, y, sales: item.sales };
    });

    // Generate paths for SVG
    const linePath = chartPoints.length > 0 
        ? chartPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') 
        : 'M 0 180 L 600 180';
    const areaPath = chartPoints.length > 0
        ? `${linePath} L 600 180 L 0 180 Z`
        : 'M 0 180 L 600 180 Z';

    return (
        <div className="space-y-4 animate-fade-in">
            <Head title="Seller Dashboard - KitabiAdda" />

            {/* ─── WELCOME & SHOP SUMMARY CARD ─── */}
            <div className="relative rounded-2xl bg-gradient-to-r from-primary to-primary/80 p-5 sm:p-6 text-white overflow-hidden shadow-md shadow-primary/10">
                {/* Visual abstract overlay patterns */}
                <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-white/5 blur-3xl pointer-events-none" />
                <div className="absolute -left-10 -bottom-10 h-48 w-48 rounded-full bg-black/5 blur-2xl pointer-events-none" />

                <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    <div className="space-y-2">
                        <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold tracking-wider uppercase backdrop-blur-sm">
                            Seller Dashboard
                        </span>
                        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                            {seller?.shop_name || user?.name || 'Seller Partner'} Hub 📚
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-100 max-w-xl font-medium leading-relaxed opacity-90">
                            Welcome back! Your bookstore is performing beautifully this week. You have <span className="text-white font-bold underline underline-offset-4 decoration-white/30">{pending_orders_count} pending {pending_orders_count === 1 ? 'order' : 'orders'}</span> to process.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <Link
                            href="/seller/books/create"
                            onClick={(e) => {
                                e.preventDefault();
                                handleQuickAction('Add Book');
                            }}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-primary shadow-sm transition-all hover:bg-slate-50 hover:scale-[1.02] active:scale-100"
                        >
                            <Plus className="h-4 w-4" />
                            <span>List a New Book</span>
                        </Link>
                        <button
                            onClick={() => handleQuickAction('Request Payout')}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-white/20 hover:scale-[1.02] backdrop-blur-xs"
                        >
                            <Coins className="h-4 w-4" />
                            <span>Request Payout</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* ─── COMMERCE METRICS GRID ─── */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {/* Revenue Card */}
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow duration-200">
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Sales Revenue</span>
                        <span className="p-1.5 rounded-lg bg-primary/10 text-primary">
                            <TrendingUp className="h-4 w-4" />
                        </span>
                    </div>
                    <div className="mt-4">
                        <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                            {formatCurrency(stats.total_revenue.value)}
                        </h3>
                        <div className="flex items-center gap-1 mt-1 text-[10px] font-bold">
                            <span className="flex items-center text-primary">
                                <ArrowUpRight className="h-3 w-3" />
                                {stats.total_revenue.change}%
                            </span>
                            <span className="text-slate-400 font-medium">vs last month</span>
                        </div>
                    </div>
                </div>

                {/* Orders Card */}
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow duration-200">
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Orders Received</span>
                        <span className="p-1.5 rounded-lg bg-sky-50 text-sky-600">
                            <ShoppingBag className="h-4 w-4" />
                        </span>
                    </div>
                    <div className="mt-4">
                        <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                            {stats.orders_received.value}
                        </h3>
                        <div className="flex items-center gap-1 mt-1 text-[10px] font-bold">
                            <span className="flex items-center text-primary">
                                <ArrowUpRight className="h-3 w-3" />
                                {stats.orders_received.change}%
                            </span>
                            <span className="text-slate-400 font-medium">vs last month</span>
                        </div>
                    </div>
                </div>

                {/* Catalog Card */}
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow duration-200">
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Book Listings</span>
                        <span className="p-1.5 rounded-lg bg-violet-50 text-violet-600">
                            <BookOpen className="h-4 w-4" />
                        </span>
                    </div>
                    <div className="mt-4">
                        <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                            {stats.books_listed.value} Books
                        </h3>
                        <div className="flex items-center gap-1 mt-1 text-[10px] font-bold">
                            <span className="flex items-center text-primary">
                                <ArrowUpRight className="h-3 w-3" />
                                {stats.books_listed.change}%
                            </span>
                            <span className="text-slate-400 font-medium">items active</span>
                        </div>
                    </div>
                </div>

                {/* Rating Card */}
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow duration-200">
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Shop Reputation</span>
                        <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                            <Star className="h-4 w-4 fill-amber-450" />
                        </span>
                    </div>
                    <div className="mt-4">
                        <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-1.5">
                            {stats.shop_rating.value} <span className="text-sm font-semibold text-slate-450">/ 5.0</span>
                        </h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-1">
                            Based on {stats.shop_rating.count} verified customer reviews
                        </p>
                    </div>
                </div>
            </div>

            {/* ─── SALES CHART & INVENTORY HIGHLIGHTS ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* SVG Earnings Trend Chart */}
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-xs font-bold text-slate-800 tracking-tight">Weekly Earnings Trend</h4>
                            <p className="text-[10px] text-slate-450 mt-0.5">Visual representation of shop revenue generated daily</p>
                        </div>
                        <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" /> Live Shop Analytics
                        </span>
                    </div>

                    {/* Styled High Fidelity Vector Graphic (SVG Chart) */}
                    <div className="w-full h-56 pt-2 select-none relative">
                        <svg className="w-full h-full overflow-visible" viewBox="0 0 600 200" preserveAspectRatio="none">
                            {/* Gradients definitions */}
                            <defs>
                                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.2" />
                                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
                                </linearGradient>
                            </defs>
                            
                            {/* Grid Lines */}
                            <line x1="0" y1="40" x2="600" y2="40" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                            <line x1="0" y1="90" x2="600" y2="90" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                            <line x1="0" y1="140" x2="600" y2="140" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                            <line x1="0" y1="180" x2="600" y2="180" stroke="#cbd5e1" strokeWidth="1" />

                            {/* Gradient Area Fill */}
                            <path
                                d={areaPath}
                                fill="url(#chartGradient)"
                            />

                            {/* Chart Line Path */}
                            <path
                                d={linePath}
                                fill="none"
                                stroke="var(--primary)"
                                strokeWidth="3"
                                strokeLinecap="round"
                            />

                            {/* Interactive Value Points */}
                            {chartPoints.map((p, idx) => (
                                <g key={idx}>
                                    <circle
                                        cx={p.x}
                                        cy={p.y}
                                        r="5"
                                        fill="#ffffff"
                                        stroke="var(--primary)"
                                        strokeWidth="2.5"
                                        className="transition-all duration-200 hover:scale-125 cursor-pointer"
                                    />
                                    <title>{sales_chart[idx].day}: {formatCurrency(p.sales)}</title>
                                </g>
                            ))}
                        </svg>

                        {/* Chart Custom Labels */}
                        <div className="absolute bottom-0 inset-x-0 flex justify-between text-[10px] font-semibold text-slate-400 px-2 pt-1">
                            {sales_chart.map((item, idx) => (
                                <span key={idx}>{item.day}</span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* High Priority Inventory Highlights */}
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-xs font-bold text-slate-800 tracking-tight">Active Catalog Highlights</h4>
                            <p className="text-[10px] text-slate-450 mt-0.5">Quick lookup of stock levels and availability</p>
                        </div>
                        <span className="p-1 rounded bg-slate-50 text-slate-500">
                            <Package className="h-4 w-4" />
                        </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {active_books.length > 0 ? (
                            active_books.map((book) => {
                                let stockColor = "text-slate-400 bg-slate-50 border border-slate-200/60";
                                if (book.status === "Low Stock") {
                                    stockColor = "text-amber-600 bg-amber-50 border border-amber-200/50 animate-pulse";
                                } else if (book.status === "Out of Stock") {
                                    stockColor = "text-rose-600 bg-rose-50 border border-rose-200/50";
                                } else if (book.status === "In Stock") {
                                    stockColor = "text-primary bg-primary/10 border border-primary/20";
                                }

                                return (
                                    <div key={book.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-700 truncate leading-snug">
                                                {book.title}
                                            </p>
                                            <span className="text-[10px] text-slate-400 mt-0.5 block truncate">
                                                by {book.author} • {formatCurrency(book.price)}
                                            </span>
                                        </div>
                                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold shrink-0 uppercase tracking-wider ${stockColor}`}>
                                            {book.status === "Low Stock" ? `${book.stock} Left` : book.status}
                                        </span>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center py-10">
                                <p className="text-xs text-slate-400 font-semibold italic">
                                    No active book listings yet.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ─── RECENT ORDERS ─── */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="px-4 py-3 flex items-center justify-between border-b border-slate-200/80 bg-slate-50/50">
                    <div>
                        <h4 className="text-xs font-bold text-slate-800 tracking-tight">Recent Orders Received</h4>
                        <p className="text-[10px] text-slate-450 mt-0.5">Status updates of transactions processed on your listed books</p>
                    </div>
                    <Link 
                        href={route('seller.orders.index')}
                        className="inline-flex items-center gap-1 text-[10px] text-primary hover:opacity-80 font-bold uppercase tracking-wider cursor-pointer"
                    >
                        <span>View All Orders</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
 
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/20 text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                                <th className="px-4 py-2.5">Order Number</th>
                                <th className="px-4 py-2.5">Customer</th>
                                <th className="px-4 py-2.5">Book Title</th>
                                <th className="px-4 py-2.5">Transaction Date</th>
                                <th className="px-4 py-2.5">Earning</th>
                                <th className="px-4 py-2.5">Order Status</th>
                                <th className="px-4 py-2.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-600">
                            {recent_orders.length > 0 ? (
                                recent_orders.map((order) => {
                                    let badgeColor = "bg-slate-50 text-slate-500 border border-slate-200/50";
                                    if (order.status === "Completed" || order.status === "Delivered") {
                                        badgeColor = "bg-primary/10 text-primary border border-primary/20";
                                    } else if (order.status === "Pending" || order.status === "Confirmed" || order.status === "Processing") {
                                        badgeColor = "bg-amber-50 text-amber-700 border border-amber-200/50 animate-pulse";
                                    } else if (order.status === "Cancelled") {
                                        badgeColor = "bg-rose-50 text-rose-600 border border-rose-200/50";
                                    }

                                    return (
                                        <tr key={order.id} className="hover:bg-slate-50/20 transition-colors">
                                            <td className="px-4 py-2.5 font-bold text-slate-750 font-mono text-[10px] uppercase">
                                                {order.order_number}
                                            </td>
                                            <td className="px-4 py-2.5">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-[10px]">
                                                        {(order.customer || 'GC').substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <span className="font-semibold text-slate-700">{order.customer}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2.5 font-medium text-slate-700">{order.title}</td>
                                            <td className="px-4 py-2.5 text-slate-400 font-semibold">{order.date}</td>
                                            <td className="px-4 py-2.5 font-extrabold text-slate-800">{formatCurrency(order.amount)}</td>
                                            <td className="px-4 py-2.5">
                                                <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${badgeColor}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2.5 text-right space-x-1.5 whitespace-nowrap">
                                                <Link 
                                                    href={route('seller.orders.show', { id: order.id })}
                                                    className="inline-flex h-8 px-2.5 items-center justify-center rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
                                                >
                                                    Details
                                                </Link>
                                                {(order.status === "Pending" || order.status === "Confirmed" || order.status === "Processing") && (
                                                    <Link 
                                                        href={route('seller.orders.show', { id: order.id })}
                                                        className="inline-flex h-8 px-2.5 items-center justify-center rounded-md bg-primary text-xs font-bold text-white hover:opacity-90 transition-colors shadow-sm cursor-pointer"
                                                    >
                                                        Ship
                                                    </Link>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400 font-semibold italic">
                                        No recent orders received yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

Dashboard.layout = (page) => <SellerLayout children={page} noCard={true} />;
