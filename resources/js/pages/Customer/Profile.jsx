import React from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import CustomerProfile from '@/components/CustomerProfile';

export default function Profile({ auth_user, addresses = [], coin_transactions = [], on_the_way_coins = 0 }) {
    return (
        <div className="min-h-screen bg-[#fcfbf7] paper-grain py-10 sm:py-16">
            <Head title="My Account - KitabiAdda" />

            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                {/* Page Title & Welcome */}
                <div className="flex flex-col gap-1 mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-905 tracking-tight font-serif">
                        My Account Dashboard
                    </h1>
                    <p className="text-sm text-slate-500">
                        Hello, <span className="font-semibold text-slate-800 capitalize">{auth_user.name}</span> — Manage your profile details and shipping addresses.
                    </p>
                </div>

                {/* Shared Profile + Address Section */}
                <CustomerProfile
                    customer={auth_user}
                    addresses={addresses}
                    profileUpdateUrl={route('customer.profile.update')}
                    showProfileImage={true}
                    canManageAddresses={true}
                    coinTransactions={coin_transactions}
                    onTheWayCoins={on_the_way_coins}
                    addressRoutes={{
                        store: route('customer.addresses.store'),
                        update: (id) => route('customer.addresses.update', id),
                        destroy: (id) => route('customer.addresses.destroy', id),
                        setDefault: (id) => route('customer.addresses.default', id),
                    }}
                />
            </div>
        </div>
    );
}

Profile.layout = (page) => <AppLayout children={page} />;
