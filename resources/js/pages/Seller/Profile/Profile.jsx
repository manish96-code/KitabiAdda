import React from 'react';
import { Head } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import SellerProfile from '@/components/SellerProfile';

export default function Profile({ seller, user, bookCount = 0 }) {
    return (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto pb-12">
            <Head title="Shop Profile - KitabiAdda" />

            {/* Header */}
            <div className="border-b border-slate-100 pb-5">
                <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">
                    Shop Profile
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                    View and manage your shop information, contact details, and bank settings.
                </p>
            </div>

            {/* Shared Profile Component */}
            <SellerProfile
                seller={seller}
                user={user}
                profileUpdateUrl={route('seller.profile.update')}
                bookCount={bookCount}
            />
        </div>
    );
}

Profile.layout = SellerLayout;
