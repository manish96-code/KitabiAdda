import React from 'react';
import { Head } from '@inertiajs/react';
import SellerLayout from '@/layouts/SellerLayout';
import SellerProfile from '@/components/SellerProfile';
import PageHeader from '@/components/PageHeader';
import { Store } from 'lucide-react';

export default function Profile({ seller, user, bookCount = 0 }) {
    return (
        <div className="space-y-4 animate-fade-in max-w-3xl mx-auto pb-12">
            <Head title="Shop Profile - KitabiAdda" />

            <PageHeader
                title="Shop Profile"
                subtitle="View and manage your shop information, contact details, and bank settings."
                icon={Store}
                iconBg="bg-primary/10"
                iconColor="text-primary"
            />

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

Profile.layout = (page) => <SellerLayout children={page} noCard={true} />;
