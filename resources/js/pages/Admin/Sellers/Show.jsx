import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import SellerProfile from '@/components/SellerProfile';
import { ArrowLeft } from 'lucide-react';

const SellerShow = ({ seller, user, bookCount = 0 }) => {
    return (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto pb-12">
            <Head title={`${seller?.shop_name || 'Seller'} - Admin`} />

            {/* Back link */}
            <Link
                href={route('admin.sellers')}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-all duration-200 group"
            >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to Sellers</span>
            </Link>

            {/* Shared SellerProfile Component */}
            <SellerProfile
                seller={seller}
                user={user}
                profileUpdateUrl={route('admin.sellers.update', seller.id)}
                bookCount={bookCount}
                isAdmin={true}
            />
        </div>
    );
};

SellerShow.layout = AdminLayout;

export default SellerShow;
