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
        total_revenue: { value: 15450, change: 12.5, positive: true },
        books_listed: { value: 38, change: 8.2, positive: true },
        orders_received: { value: 124, change: 15.1, positive: true },
        shop_rating: { value: 4.8, count: 24 }
    },
    recent_orders = [
        { id: '1084', customer: 'Ramesh Kumar', title: 'The Alchemist', amount: 299, status: 'Completed', date: '2026-05-23' },
        { id: '1083', customer: 'Anjali Sharma', title: 'Wings of Fire', amount: 395, status: 'Pending', date: '2026-05-23' },
        { id: '1082', customer: 'David Miller', title: 'Rich Dad Poor Dad', amount: 450, status: 'Pending', date: '2026-05-22' },
        { id: '1081', customer: 'Siddharth Sen', title: 'Atomic Habits', amount: 520, status: 'Completed', date: '2026-05-21' },
        { id: '1080', customer: 'Neha Patel', title: 'Train to Pakistan', amount: 180, status: 'Cancelled', date: '2026-05-20' }
    ],
    active_books = [
        { id: 1, title: 'The Alchemist', author: 'Paulo Coelho', price: 299, stock: 12, status: 'In Stock' },
        { id: 2, title: 'Wings of Fire', author: 'A.P.J. Abdul Kalam', price: 395, stock: 2, status: 'Low Stock' },
        { id: 3, title: 'Rich Dad Poor Dad', author: 'Robert Kiyosaki', price: 450, stock: 15, status: 'In Stock' },
        { id: 4, title: 'Atomic Habits', author: 'James Clear', price: 520, stock: 0, status: 'Out of Stock' }
    ],
    sales_chart = [
        { day: 'Mon', sales: 1200 },
        { day: 'Tue', sales: 1900 },
        { day: 'Wed', sales: 1500 },
        { day: 'Thu', sales: 2800 },
        { day: 'Fri', sales: 2200 },
        { day: 'Sat', sales: 3400 },
        { day: 'Sun', sales: 2450 }
    ],
    seller = null
}) {
    const { auth } = usePage().props;
    const user = auth?.user;
    
    // Quick notification simulation
    const handleQuickAction = (action) => {
        toast.success(`Action "${action}" simulated successfully.`);
    };

    // Helper to format currency
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(value);
    };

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
                            Welcome back! Your bookstore is performing beautifully this week. You have <span className="text-white font-bold underline underline-offset-4 decoration-white/30">2 pending orders</span> to process.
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
                                d="M 0 180 L 0 130 Q 100 80 150 110 T 300 40 T 450 20 T 600 80 L 600 180 Z"
                                fill="url(#chartGradient)"
                            />

                            {/* Chart Line Path */}
                            <path
                                d="M 0 130 Q 100 80 150 110 T 300 40 T 450 20 T 600 80"
                                fill="none"
                                stroke="var(--primary)"
                                strokeWidth="3"
                                strokeLinecap="round"
                            />

                            {/* Interactive Value Points */}
                            <circle cx="150" cy="110" r="5" fill="#ffffff" stroke="var(--primary)" strokeWidth="2.5" />
                            <circle cx="300" cy="40" r="5" fill="#ffffff" stroke="var(--primary)" strokeWidth="2.5" />
                            <circle cx="450" cy="20" r="5" fill="#ffffff" stroke="var(--primary)" strokeWidth="2.5" />
                            <circle cx="600" cy="80" r="5" fill="#ffffff" stroke="var(--primary)" strokeWidth="2.5" />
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
                        {active_books.map((book) => {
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
                        })}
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
                    <button 
                        onClick={() => handleQuickAction('View All Orders')}
                        className="inline-flex items-center gap-1 text-[10px] text-primary hover:opacity-80 font-bold uppercase tracking-wider"
                    >
                        <span>View All Orders</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/20 text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                                <th className="px-4 py-2.5">Order ID</th>
                                <th className="px-4 py-2.5">Customer</th>
                                <th className="px-4 py-2.5">Book Title</th>
                                <th className="px-4 py-2.5">Transaction Date</th>
                                <th className="px-4 py-2.5">Amount</th>
                                <th className="px-4 py-2.5">Order Status</th>
                                <th className="px-4 py-2.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-600">
                            {recent_orders.map((order) => {
                                let badgeColor = "bg-slate-50 text-slate-500 border border-slate-200/50";
                                if (order.status === "Completed") {
                                    badgeColor = "bg-primary/10 text-primary border border-primary/20";
                                } else if (order.status === "Pending") {
                                    badgeColor = "bg-amber-50 text-amber-700 border border-amber-200/50 animate-pulse";
                                } else if (order.status === "Cancelled") {
                                    badgeColor = "bg-rose-50 text-rose-600 border border-rose-200/50";
                                }

                                return (
                                    <tr key={order.id} className="hover:bg-slate-50/20 transition-colors">
                                        <td className="px-4 py-2.5 font-bold text-slate-700">#{order.id}</td>
                                        <td className="px-4 py-2.5">
                                            <div className="flex items-center gap-2">
                                                <div className="h-7 w-7 rounded-full bg-slate-100 text-slate-655 flex items-center justify-center font-bold text-[10px]">
                                                    {order.customer.substring(0, 2).toUpperCase()}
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
                                            <button 
                                                onClick={() => handleQuickAction(`Process Order #${order.id}`)}
                                                className="inline-flex h-8 px-2.5 items-center justify-center rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
                                            >
                                                Details
                                            </button>
                                            {order.status === "Pending" && (
                                                <button 
                                                    onClick={() => toast.success(`Order #${order.id} marked as Shipped!`)}
                                                    className="inline-flex h-8 px-2.5 items-center justify-center rounded-md bg-primary text-xs font-bold text-white hover:opacity-90 transition-colors shadow-sm cursor-pointer"
                                                >
                                                    Ship
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

Dashboard.layout = (page) => <SellerLayout children={page} noCard={true} />;
