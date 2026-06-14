import React from 'react';
import { Head } from '@inertiajs/react';
import RiderLayout from '@/layouts/RiderLayout';
import RiderProfile from '@/components/RiderProfile';

function Profile({ rider, user }) {
    return (
        <>
            <Head title="My Profile" />

            <div className="mb-6 animate-fade-in max-w-4xl mx-auto">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    My Profile
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    View and update your personal details, vehicle credentials, and residential address.
                </p>
            </div>

            <div className="max-w-4xl mx-auto pb-12 animate-fade-in">
                <RiderProfile
                    rider={rider}
                    user={user}
                    profileUpdateUrl={route('rider.profile.update')}
                />
            </div>
        </>
    );
}

Profile.layout = page => <RiderLayout>{page}</RiderLayout>;

export default Profile;
