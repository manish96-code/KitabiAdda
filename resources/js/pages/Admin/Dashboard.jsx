import React, { useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { 
    BookOpen, 
    Users, 
    DollarSign, 
    Clock, 
    ArrowUpRight, 
    TrendingUp, 
    Check, 
    X, 
    Eye, 
    FileText, 
    ChevronRight,
    ArrowRight,
    Filter,
    Download
} from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = ({ dbStats }) => {
    // --- State for chart timeframe selection ---
    const [timeframe, setTimeframe] = useState('Monthly');

    // --- State for dynamic seller requests mock actions ---
    const [sellers, setSellers] = useState([
        { id: 1, name: 'Rohan Sharma', shop: 'Sharma Book Depot', date: '2026-05-22', status: 'Pending', type: 'Retailer' },
        { id: 2, name: 'Anjali Verma', shop: 'BookHaven Publishers', date: '2026-05-21', status: 'Pending', type: 'Distributor' },
        { id: 3, name: 'Priya Patel', shop: 'EduWorld Books', date: '2026-05-20', status: 'Approved', type: 'Retailer' },
        { id: 4, name: 'Amit Singh', shop: 'Ganga Publications', date: '2026-05-19', status: 'Pending', type: 'Publisher' },
    ]);

    const handleSellerAction = (id, action) => {
        setSellers(prev => 
            prev.map(seller => {
                if (seller.id === id) {
                    return { ...seller, status: action === 'approve' ? 'Approved' : 'Rejected' };
                }
                return seller;
            })
        );
        
        const seller = sellers.find(s => s.id === id);
        if (action === 'approve') {
            toast.success(`Approved registration for "${seller.shop}"!`);
        } else {
            toast.error(`Rejected registration for "${seller.shop}".`);
        }
    };

    // --- Overview stats configuration ---
    const stats = [
        {
            name: 'Total Active Books',
            value: '12,450',
            change: '+14% from last month',
            isPositive: true,
            icon: BookOpen,
            colorClass: 'bg-primary/10 text-primary ring-primary/10',
        },
        {
            name: 'Verified Sellers',
            value: dbStats?.verifiedSellers !== undefined ? String(dbStats.verifiedSellers) : '182',
            change: dbStats?.totalSellers !== undefined ? `${dbStats.totalSellers} total registered` : '+12 new this week',
            isPositive: true,
            icon: Users,
            colorClass: 'bg-emerald-50 text-emerald-600 ring-emerald-500/10',
        },
        {
            name: 'Registered Customers',
            value: dbStats?.totalCustomers !== undefined ? String(dbStats.totalCustomers) : '1,240',
            change: 'Active on portal',
            isPositive: true,
            icon: Users,
            colorClass: 'bg-rose-50 text-rose-600 ring-rose-500/10',
        },
        {
            name: 'Pending Seller Audits',
            value: dbStats?.pendingSellers !== undefined ? `${dbStats.pendingSellers} Accounts` : '8 Accounts',
            change: 'Requires manual review',
            isPositive: null,
            icon: Clock,
            colorClass: 'bg-amber-50 text-amber-600 ring-amber-500/10',
        },
    ];


    // --- Mock activities timeline data ---
    const activities = [
        { id: 1, type: 'book', text: 'New book "Metamorphosis" added by seller Sharma Depot.', time: '10 mins ago' },
        { id: 2, type: 'seller', text: 'Anjali Verma uploaded GST verification certificate.', time: '42 mins ago' },
        { id: 3, type: 'backup', text: 'Automated daily database migration & backup successful.', time: '2 hours ago' },
        { id: 4, type: 'order', text: 'Order #ORD-9844 dispatched to buyer in New Delhi.', time: '5 hours ago' },
        { id: 5, type: 'config', text: 'Admin updated category tag list database index.', time: '1 day ago' },
    ];

    return (
        <div className="space-y-8 animate-fade-in">
            {/* ─── TITLE HEADER ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                        Dashboard Overview
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Real-time analytics, verified seller listings, and recent system operations.
                    </p>
                </div>
                
                {/* Actions Panel */}
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => toast.success('Report download started...')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50 transition-all cursor-pointer"
                    >
                        <Download className="h-3.5 w-3.5" />
                        Export Data
                    </button>
                    <button 
                        onClick={() => toast.success('Analytics filters refreshed')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-opacity-95 transition-all cursor-pointer"
                    >
                        <Filter className="h-3.5 w-3.5" />
                        Quick Filter
                    </button>
                </div>
            </div>

            {/* ─── STATS CARDS GRID ─── */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                        <div 
                            key={idx} 
                            className="relative overflow-hidden rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-slate-300"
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
                                <h3 className="text-2xl font-bold tracking-tight text-slate-800">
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
                                        <span className="text-rose-600 flex items-center">
                                            <ArrowUpRight className="h-3 w-3 transform rotate-90" />
                                            {item.change}
                                        </span>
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

            {/* ─── ANALYTICS AREA CHART SECTION ─── */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                    <div>
                        <h3 className="text-sm font-bold text-slate-800">
                            Growth & Transaction Trends
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                            Visual overview of bookstore sales value and new customer acquisitions.
                        </p>
                    </div>

                    {/* Timeframe Select Tab */}
                    <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                        {['Weekly', 'Monthly', 'Yearly'].map((t) => (
                            <button
                                key={t}
                                onClick={() => {
                                    setTimeframe(t);
                                    toast.success(`Timeframe changed to ${t}`);
                                }}
                                className={`rounded-md px-2.5 py-1 text-[10px] font-semibold transition-all ${
                                    timeframe === t 
                                        ? 'bg-white text-primary shadow-xs' 
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>

                {/* SVG Rendered Premium Visual Analytics Curve */}
                <div className="mt-6">
                    <div className="h-44 w-full relative">
                        <svg className="h-full w-full" viewBox="0 0 500 150" preserveAspectRatio="none">
                            <defs>
                                <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.2" />
                                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            
                            {/* Grid Lines */}
                            <line x1="0" y1="37.5" x2="500" y2="37.5" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
                            <line x1="0" y1="75" x2="500" y2="75" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
                            <line x1="0" y1="112.5" x2="500" y2="112.5" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
 
                            {/* Chart Area Fill */}
                            <path 
                                d="M 0 130 C 50 110, 100 80, 150 90 C 200 100, 250 50, 300 40 C 350 30, 400 70, 500 20 L 500 150 L 0 150 Z" 
                                fill="url(#chart-gradient)" 
                            />
                            
                            {/* Chart Main Stroke Line */}
                            <path 
                                d="M 0 130 C 50 110, 100 80, 150 90 C 200 100, 250 50, 300 40 C 350 30, 400 70, 500 20" 
                                fill="none" 
                                stroke="var(--color-primary)" 
                                strokeWidth="2.5" 
                                strokeLinecap="round" 
                            />
 
                            {/* Interactive glowing dots */}
                            <circle cx="150" cy="90" r="4.5" fill="var(--color-primary)" stroke="#ffffff" strokeWidth="2" className="animate-pulse" />
                            <circle cx="300" cy="40" r="4.5" fill="var(--color-primary)" stroke="#ffffff" strokeWidth="2" className="animate-pulse" />
                            <circle cx="500" cy="20" r="5" fill="var(--color-primary)" stroke="#ffffff" strokeWidth="2" />
                        </svg>
                        
                        <div className="absolute top-2 left-[58%] rounded border border-primary/20 bg-white/95 px-2 py-1 shadow-md text-[9px] font-bold text-slate-700 pointer-events-none hidden sm:block">
                            <span className="text-primary">Peak:</span> ₹1.8L gross sales value
                        </div>
                    </div>

                    {/* Chart X-Axis Labels */}
                    <div className="flex justify-between border-t border-slate-100 pt-3 text-[10px] font-medium text-slate-400 px-1">
                        <span>Jan</span>
                        <span>Feb</span>
                        <span>Mar</span>
                        <span>Apr</span>
                        <span>May (Current)</span>
                    </div>
                </div>
            </div>

            {/* ─── SPLIT TABLES ROW: REQUESTS & ACTIVITY ─── */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                
                {/* 1. SELLER REGISTRATION AUDITS (7 cols) */}
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col justify-between">
                    <div>
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div>
                                <h3 className="text-sm font-bold text-slate-800">
                                    Seller Registration Requests
                                </h3>
                                <p className="text-[10px] text-slate-400 mt-0.5">
                                    Pending business audits from independent book retailers.
                                </p>
                            </div>
                            <span className="rounded bg-primary/10 px-2 py-0.5 text-[9px] font-bold text-primary uppercase">
                                Audit Queue
                            </span>
                        </div>

                        {/* Audit Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/20 text-[10px] font-bold text-slate-400 uppercase">
                                        <th className="px-5 py-3">Bookstore Shop</th>
                                        <th className="px-5 py-3">Representative</th>
                                        <th className="px-5 py-3">Status</th>
                                        <th className="px-5 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                                    {sellers.map((seller) => (
                                        <tr key={seller.id} className="hover:bg-slate-50/40 transition-colors">
                                            <td className="px-5 py-3.5">
                                                <p className="font-semibold text-slate-800 leading-none">
                                                    {seller.shop}
                                                </p>
                                                <span className="text-[9px] text-slate-400 font-medium mt-0.5 block">
                                                    {seller.type} • Requested {seller.date}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5 text-slate-500 font-medium">
                                                {seller.name}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold ${
                                                    seller.status === 'Approved' 
                                                        ? 'bg-emerald-50 text-emerald-700' 
                                                        : seller.status === 'Rejected'
                                                        ? 'bg-rose-50 text-rose-700'
                                                        : 'bg-amber-50 text-amber-700'
                                                }`}>
                                                    {seller.status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5 text-right space-x-1 whitespace-nowrap">
                                                {seller.status === 'Pending' ? (
                                                    <>
                                                        <button 
                                                            onClick={() => handleSellerAction(seller.id, 'approve')}
                                                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 transition-colors cursor-pointer"
                                                            title="Approve verification"
                                                        >
                                                            <Check className="h-3.5 w-3.5" />
                                                        </button>
                                                        <button 
                                                            onClick={() => handleSellerAction(seller.id, 'reject')}
                                                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-colors cursor-pointer"
                                                            title="Reject request"
                                                        >
                                                            <X className="h-3.5 w-3.5" />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span className="text-[10px] text-slate-400 font-medium">
                                                        Processed
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    
                    {/* Table Footer Link */}
                    <div className="border-t border-slate-100 px-5 py-3.5 flex justify-end">
                        <button 
                            onClick={() => toast.info('Redirecting to full seller management...')}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:opacity-85 transition-colors"
                        >
                            Manage All Sellers
                            <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>

                {/* 2. RECENT ACTIVITY TIMELINE (5 cols) */}
                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col justify-between">
                    <div>
                        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="text-sm font-bold text-slate-800">
                                Operations Activity Log
                            </h3>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                                Automated system updates and critical administrator footprints.
                            </p>
                        </div>

                        {/* Activity Feed */}
                        <div className="p-5 space-y-4">
                            {activities.map((act) => (
                                <div key={act.id} className="flex gap-3 text-xs leading-normal">
                                    {/* Timeline accent circle */}
                                    <div className="relative flex flex-col items-center">
                                        <div className="h-2 w-2 rounded-full bg-primary ring-4 ring-primary/10 mt-1.5" />
                                        <div className="h-full w-px bg-slate-150 absolute top-4 bottom-0" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-slate-600 text-[11px]">
                                            {act.text}
                                        </p>
                                        <span className="text-[9px] text-slate-400 font-medium block mt-0.5">
                                            {act.time}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* View All Actions */}
                    <div className="border-t border-slate-100 px-5 py-3.5">
                        <button 
                            onClick={() => toast.info('Opening system audit logs...')}
                            className="w-full inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                            <FileText className="h-3.5 w-3.5 text-slate-400" />
                            View Audit History
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

Dashboard.layout = AdminLayout;

export default Dashboard;

