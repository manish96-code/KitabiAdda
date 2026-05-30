import { Head, usePage } from '@inertiajs/react';
import RiderLayout from '@/layouts/RiderLayout';
import { Bike, Package, Wallet, Clock, TrendingUp, MapPin } from 'lucide-react';

function Dashboard() {
    const { rider } = usePage().props;

    const statsCards = [
        {
            title: 'Total Deliveries',
            value: '0',
            icon: Package,
            color: 'from-orange-500 to-orange-600',
            shadowColor: 'shadow-orange-500/15',
            description: 'All time deliveries'
        },
        {
            title: 'Total Earnings',
            value: '₹0',
            icon: Wallet,
            color: 'from-emerald-500 to-emerald-600',
            shadowColor: 'shadow-emerald-500/15',
            description: 'Lifetime earnings'
        },
        {
            title: 'Active Rides',
            value: '0',
            icon: Bike,
            color: 'from-blue-500 to-blue-600',
            shadowColor: 'shadow-blue-500/15',
            description: 'Currently in progress'
        },
        {
            title: 'Avg Delivery Time',
            value: '0 min',
            icon: Clock,
            color: 'from-violet-500 to-violet-600',
            shadowColor: 'shadow-violet-500/15',
            description: 'Average completion time'
        },
    ];

    return (
        <>
            <Head title="Rider Dashboard" />

            {/* Page Header */}
            <div className="mb-8">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    Rider Dashboard
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Track your deliveries, earnings, and performance at a glance.
                </p>
            </div>

            {/* Status Badge */}
            {rider && (
                <div className="mb-6">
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
                        Account: {rider.status.charAt(0).toUpperCase() + rider.status.slice(1)}
                    </span>
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {statsCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.title}
                            className={`relative overflow-hidden rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm ${card.shadowColor} transition-all duration-200 hover:shadow-md hover:-translate-y-0.5`}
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

            {/* Quick Actions / Placeholder Content */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Deliveries */}
                <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                            <Package className="h-4 w-4 text-orange-500" />
                            Recent Deliveries
                        </h3>
                    </div>
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                        <div className="rounded-full bg-orange-50 p-4 mb-3">
                            <Package className="h-8 w-8 text-orange-400" />
                        </div>
                        <p className="text-sm font-semibold text-slate-600">No deliveries yet</p>
                        <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
                            Your recent delivery orders will appear here once you start delivering.
                        </p>
                    </div>
                </div>

                {/* Earnings Overview */}
                <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-emerald-500" />
                            Earnings Overview
                        </h3>
                    </div>
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                        <div className="rounded-full bg-emerald-50 p-4 mb-3">
                            <Wallet className="h-8 w-8 text-emerald-400" />
                        </div>
                        <p className="text-sm font-semibold text-slate-600">No earnings data</p>
                        <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
                            Your earnings breakdown will be displayed here as you complete deliveries.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = page => <RiderLayout>{page}</RiderLayout>;

export default Dashboard;
