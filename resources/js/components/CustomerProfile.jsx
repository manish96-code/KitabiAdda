import React, { useState, useRef } from 'react';
import { useForm, router, Link } from '@inertiajs/react';
import {
    User, Mail, Phone, MapPin, Plus, Save, Loader2,
    Calendar, Camera, Image as ImageIcon, ClipboardList, Heart, Settings, Award, Coins
} from 'lucide-react';
import AddressCard from '@/components/AddressCard';
import AddressForm from '@/components/AddressForm';
import ConfirmModal from '@/components/ConfirmModal';

export default function CustomerProfile({
    customer,
    addresses = [],
    profileUpdateUrl,
    showProfileImage = false,
    canManageAddresses = false,
    addressRoutes = null,
    coinTransactions = [],
    onTheWayCoins = 0,
}) {
    /* local state */
    const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [addressToDelete, setAddressToDelete] = useState(null);
    const fileInputRef = useRef(null);

    const initials = customer.name
        ? customer.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
        : 'CU';

    /* Profile Form */
    const profileForm = useForm({
        _method: 'put',
        name: customer.name || '',
        email: customer.email || '',
        mobile: customer.mobile || '',
        gender: customer.gender || '',
        dob: customer.dob || '',
        ...(showProfileImage ? { profile_image: null } : {}),
    });

    const handleProfileSubmit = (e) => {
        e.preventDefault();
        profileForm.post(profileUpdateUrl, {
            onSuccess: () => {
                if (showProfileImage) {
                    profileForm.reset('profile_image');
                    setImagePreview(null);
                }
            },
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            profileForm.setData('profile_image', file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    /* Address Form */
    const addressForm = useForm({
        receiver_name: '',
        receiver_phone: '',
        address_line_1: '',
        address_line_2: '',
        city: '',
        state: '',
        pincode: '',
        type: 'home',
        is_default: false,
    });

    const openAddForm = () => {
        setEditingAddress(null);
        addressForm.setData({
            receiver_name: customer?.name || '',
            receiver_phone: customer?.mobile || '',
            address_line_1: '',
            address_line_2: '',
            city: '',
            state: '',
            pincode: '',
            type: 'home',
            is_default: false,
        });
        addressForm.clearErrors();
        setIsAddressFormOpen(true);
    };

    const openEditForm = (address) => {
        setEditingAddress(address);
        addressForm.setData({
            receiver_name: address.receiver_name || '',
            receiver_phone: address.receiver_phone || '',
            address_line_1: address.address_line_1 || '',
            address_line_2: address.address_line_2 || '',
            city: address.city || '',
            state: address.state || '',
            pincode: address.pincode || '',
            type: address.type || 'home',
            is_default: address.is_default ? true : false,
        });
        addressForm.clearErrors();
        setIsAddressFormOpen(true);
    };

    const handleAddressSubmit = (e) => {
        e.preventDefault();
        if (editingAddress) {
            addressForm.put(addressRoutes.update(editingAddress.id), {
                onSuccess: () => {
                    setIsAddressFormOpen(false);
                },
            });
        } else {
            addressForm.post(addressRoutes.store, {
                onSuccess: () => {
                    setIsAddressFormOpen(false);
                },
            });
        }
    };

    const handleDeleteAddress = (id) => {
        setAddressToDelete(id);
    };

    const confirmDeleteAddress = () => {
        if (addressToDelete) {
            router.delete(addressRoutes.destroy(addressToDelete), {
                preserveScroll: true,
                onSuccess: () => {
                    setAddressToDelete(null);
                },
            });
        }
    };

    const handleSetDefault = (id) => {
        router.post(addressRoutes.setDefault(id), {}, {
            preserveScroll: true,
        });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* LEFT COLUMN: Sidebar Menu */}
            <div className="lg:col-span-1 space-y-6">
                <div className="bg-white/80 backdrop-blur-sm rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
                    <nav className="flex flex-col p-2 space-y-1">
                        <Link
                            href={route('customer.profile')}
                            className="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-xl transition bg-[#0c142c] text-white"
                        >
                            <User className="h-4.5 w-4.5 shrink-0" />
                            <span>Profile Info</span>
                        </Link>
                        <Link
                            href={route('customer.orders')}
                            className="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-xl transition text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                        >
                            <ClipboardList className="h-4.5 w-4.5 shrink-0" />
                            <span>Order History</span>
                        </Link>
                        <Link
                            href={route('customer.wishlist.index')}
                            className="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-xl transition text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                        >
                            <Heart className="h-4.5 w-4.5 shrink-0" />
                            <span>My Wishlist</span>
                        </Link>
                        <Link
                            href={route('customer.profile')}
                            className="flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-xl transition text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                        >
                            <Settings className="h-4.5 w-4.5 shrink-0" />
                            <span>Account Settings</span>
                        </Link>
                    </nav>
                </div>

                {/* Reward Coins Box */}
                <div className="bg-amber-50/40 border border-amber-200/50 rounded-lg p-5 space-y-4 shadow-3xs">
                    <div className="space-y-2">
                        <div className="flex items-center gap-1.5">
                            <Coins className="h-4.5 w-4.5 text-amber-500 fill-amber-500" />
                            <p className="text-[9px] font-black tracking-widest text-amber-800 uppercase">Loyalty Coins</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 font-bold">Available Balance</p>
                            <h4 className="text-xl font-black text-slate-800">{customer.coins ?? 0} Coins</h4>
                        </div>
                        {onTheWayCoins > 0 && (
                            <div className="pt-1.5 border-t border-amber-200/30 flex justify-between items-center text-[10px] text-amber-700 font-bold">
                                <span>On the way (lock period):</span>
                                <span className="font-mono text-xs">+{onTheWayCoins}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* RIGHT COLUMN: Profile Content & Address Book */}
            <div className="lg:col-span-3 space-y-8">
                {/* Profile Card */}
                <div className="bg-white/80 backdrop-blur-sm rounded-lg border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-6">
                    {/* User profile photo top part */}
                    <div className="flex flex-col items-center text-center pb-6 border-b border-slate-100 relative">
                        <div className="relative group">
                            {showProfileImage && (imagePreview || customer.profile_image) ? (
                                <img
                                    src={imagePreview || customer.profile_image}
                                    alt="Profile"
                                    className="h-24 w-24 rounded-full object-cover border border-slate-200 bg-white"
                                />
                            ) : (
                                <div className="h-24 w-24 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-400 text-white flex items-center justify-center font-extrabold text-2xl border border-white">
                                    {initials}
                                </div>
                            )}
                            {showProfileImage && (
                                <>
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute bottom-0 right-0 h-8 w-8 bg-indigo-600 rounded-full border-2 border-white flex items-center justify-center text-white hover:bg-indigo-700 transition cursor-pointer"
                                        title="Change Profile Picture"
                                    >
                                        <Camera className="h-4 w-4" />
                                    </button>
                                    <input
                                        type="file"
                                        className="hidden"
                                        ref={fileInputRef}
                                        accept="image/*"
                                        onChange={handleImageChange}
                                    />
                                </>
                            )}
                        </div>
                        <h3 className="text-base font-bold text-slate-800 mt-3 capitalize">{customer.name}</h3>
                        <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Literary Club Gold Member</p>
                    </div>

                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 font-serif">
                            Personal Information
                        </h2>
                    </div>

                    <form onSubmit={handleProfileSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            {/* Full Name */}
                            <div>
                                <label htmlFor="cp-name" className="block text-[10px] font-black tracking-widest text-slate-400 mb-1.5 uppercase">
                                    Full Name *
                                </label>
                                <input
                                    id="cp-name"
                                    type="text"
                                    value={profileForm.data.name}
                                    onChange={(e) => profileForm.setData('name', e.target.value)}
                                    className={`w-full rounded-lg border ${profileForm.errors.name ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-indigo-500'} bg-white py-2 px-3 text-xs text-slate-700 placeholder-slate-400 transition focus:outline-none`}
                                />
                                {profileForm.errors.name && (
                                    <p className="mt-1 text-[11px] font-semibold text-rose-500">{profileForm.errors.name}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <label htmlFor="cp-email" className="block text-[10px] font-black tracking-widest text-slate-400 mb-1.5 uppercase">
                                    Email Address *
                                </label>
                                <input
                                    id="cp-email"
                                    type="email"
                                    value={profileForm.data.email}
                                    onChange={(e) => profileForm.setData('email', e.target.value)}
                                    className={`w-full rounded-lg border ${profileForm.errors.email ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-indigo-500'} bg-white py-2 px-3 text-xs text-slate-700 placeholder-slate-400 transition focus:outline-none`}
                                />
                                {profileForm.errors.email && (
                                    <p className="mt-1 text-[11px] font-semibold text-rose-500">{profileForm.errors.email}</p>
                                )}
                            </div>

                            {/* Mobile */}
                            <div>
                                <label htmlFor="cp-mobile" className="block text-[10px] font-black tracking-widest text-slate-400 mb-1.5 uppercase">
                                    Mobile Number *
                                </label>
                                <input
                                    id="cp-mobile"
                                    type="text"
                                    value={profileForm.data.mobile}
                                    onChange={(e) => profileForm.setData('mobile', e.target.value)}
                                    placeholder="e.g. 9876543210"
                                    className={`w-full rounded-lg border ${profileForm.errors.mobile ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-indigo-500'} bg-white py-2 px-3 text-xs text-slate-700 placeholder-slate-400 transition focus:outline-none`}
                                />
                                {profileForm.errors.mobile && (
                                    <p className="mt-1 text-[11px] font-semibold text-rose-500">{profileForm.errors.mobile}</p>
                                )}
                            </div>

                            {/* Date of Birth */}
                            <div>
                                <label htmlFor="cp-dob" className="block text-[10px] font-black tracking-widest text-slate-400 mb-1.5 uppercase">
                                    Date of Birth
                                </label>
                                <input
                                    id="cp-dob"
                                    type="date"
                                    value={profileForm.data.dob}
                                    onChange={(e) => profileForm.setData('dob', e.target.value)}
                                    className={`w-full rounded-lg border ${profileForm.errors.dob ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-indigo-500'} bg-white py-2 px-3 text-xs text-slate-700 transition focus:outline-none`}
                                />
                                {profileForm.errors.dob && (
                                    <p className="mt-1 text-[11px] font-semibold text-rose-500">{profileForm.errors.dob}</p>
                                )}
                            </div>

                            {/* Gender */}
                            <div>
                                <label htmlFor="cp-gender" className="block text-[10px] font-black tracking-widest text-slate-400 mb-1.5 uppercase">
                                    Gender
                                </label>
                                <select
                                    id="cp-gender"
                                    value={profileForm.data.gender}
                                    onChange={(e) => profileForm.setData('gender', e.target.value)}
                                    className={`w-full rounded-lg border ${profileForm.errors.gender ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-indigo-500'} bg-white py-2 px-3 text-xs font-semibold text-slate-700 transition focus:outline-none cursor-pointer`}
                                >
                                    <option value="">Select Gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                                {profileForm.errors.gender && (
                                    <p className="mt-1 text-[11px] font-semibold text-rose-500">{profileForm.errors.gender}</p>
                                )}
                            </div>
                        </div>

                        {/* Profile Image Errors */}
                        {showProfileImage && profileForm.errors.profile_image && (
                            <p className="text-[11px] font-semibold text-rose-500 bg-rose-50 p-2 rounded-lg border border-rose-100 flex items-center gap-1.5">
                                <ImageIcon className="h-3.5 w-3.5" />
                                {profileForm.errors.profile_image}
                            </p>
                        )}

                        {/* Save Button */}
                        <div className="flex justify-end pt-4 border-t border-slate-100">
                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="inline-flex h-9 px-5 items-center justify-center gap-2 rounded-md bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition duration-200 disabled:opacity-50 cursor-pointer shadow-xs"
                            >
                                {profileForm.processing ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4" />
                                )}
                                <span>{profileForm.processing ? 'Saving...' : 'Save Profile'}</span>
                            </button>
                        </div>
                    </form>
                </div>

                {/* ADDRESS BOOK SECTION */}
                {canManageAddresses && addressRoutes && (
                    <div className="bg-white/80 backdrop-blur-sm rounded-lg border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-6">
                        {isAddressFormOpen ? (
                            <AddressForm
                                form={addressForm}
                                onSubmit={handleAddressSubmit}
                                onCancel={() => setIsAddressFormOpen(false)}
                                editingAddress={editingAddress}
                            />
                        ) : (
                            <>
                                {/* Header Row */}
                                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                                    <div>
                                        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 font-serif">
                                            Address Book
                                        </h2>
                                        <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Configure your default shipping locations.</p>
                                    </div>
                                    <button
                                        onClick={openAddForm}
                                        className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition duration-200 cursor-pointer shadow-xs"
                                    >
                                        <Plus className="h-4 w-4" />
                                        <span>Add Address</span>
                                    </button>
                                </div>

                                {/* Address List */}
                                {addresses.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {addresses.map((address) => (
                                            <AddressCard
                                                key={address.id}
                                                address={address}
                                                onEdit={openEditForm}
                                                onDelete={handleDeleteAddress}
                                                onSetDefault={handleSetDefault}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 rounded-xl border border-slate-200">
                                        <div className="h-14 w-14 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                                            <MapPin className="h-6 w-6 text-indigo-500" />
                                        </div>
                                        <div className="space-y-1">
                                            <h3 className="text-xs font-bold text-slate-700">No addresses saved yet</h3>
                                            <p className="text-[11px] text-slate-400 max-w-xs font-semibold leading-relaxed">
                                                Save your home or office delivery addresses to make checkouts fast and seamless.
                                            </p>
                                        </div>
                                        <button
                                            onClick={openAddForm}
                                            className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition duration-200 cursor-pointer"
                                        >
                                            <Plus className="h-4 w-4" />
                                            <span>Add Your First Address</span>
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}

                {/* LOYALTY COINS TRANSACTION HISTORY */}
                <div className="bg-white/80 backdrop-blur-sm rounded-lg border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-6">
                    <div>
                        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 font-serif">
                            Coins Transaction History
                        </h2>
                        <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Track your reward coins earnings and redemption details.</p>
                    </div>

                    {coinTransactions.length > 0 ? (
                        <div className="overflow-x-auto rounded-lg border border-slate-105 bg-white">
                            <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                                <thead className="bg-slate-55/60 font-bold text-slate-650">
                                    <tr>
                                        <th className="px-4 py-3 text-slate-500 uppercase tracking-wider font-extrabold text-[9px]">Date</th>
                                        <th className="px-4 py-3 text-slate-500 uppercase tracking-wider font-extrabold text-[9px]">Type</th>
                                        <th className="px-4 py-3 text-slate-500 uppercase tracking-wider font-extrabold text-[9px]">Status</th>
                                        <th className="px-4 py-3 text-slate-500 uppercase tracking-wider font-extrabold text-[9px]">Coins</th>
                                        <th className="px-4 py-3 text-slate-500 uppercase tracking-wider font-extrabold text-[9px]">Description</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 bg-white font-medium text-slate-700">
                                    {coinTransactions.map((tx) => {
                                        const amountColor = tx.amount > 0 ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold';
                                        const formattedAmount = tx.amount > 0 ? `+${tx.amount}` : tx.amount;

                                        const statusBadge = tx.status === 'completed' 
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100 border'
                                            : tx.status === 'on_the_way'
                                                ? 'bg-amber-50 text-amber-700 border-amber-100 border'
                                                : tx.status === 'pending'
                                                    ? 'bg-blue-50 text-blue-700 border-blue-100 border'
                                                    : 'bg-slate-50 text-slate-400 border-slate-100 border';

                                        const readableType = {
                                            signup_bonus: 'Welcome Bonus',
                                            order_credit: 'Order Earning',
                                            order_refund_debit: 'Refund Debit',
                                            book_review_bonus: 'Book Review Bonus',
                                            rider_review_bonus: 'Rider Review Bonus',
                                            order_redemption: 'Checkout Redemption',
                                            redemption_refund: 'Redemption Refund',
                                        }[tx.type] || tx.type.replace('_', ' ');

                                        return (
                                            <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="whitespace-nowrap px-4 py-3 text-slate-500 font-semibold">
                                                    {new Date(tx.created_at).toLocaleDateString('en-IN', {
                                                        day: 'numeric', month: 'short', year: 'numeric'
                                                    })}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 capitalize font-bold text-slate-700">{readableType}</td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${statusBadge}`}>
                                                        {tx.status.replace('_', ' ')}
                                                    </span>
                                                </td>
                                                <td className={`whitespace-nowrap px-4 py-3 font-mono text-xs font-black ${amountColor}`}>
                                                    {formattedAmount}
                                                </td>
                                                <td className="px-4 py-3 text-slate-500 max-w-xs truncate" title={tx.description}>
                                                    {tx.description}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-10 text-center space-y-2.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/20">
                            <Coins className="h-7 w-7 text-slate-350" />
                            <h3 className="text-xs font-extrabold text-slate-700">No coins transactions yet</h3>
                            <p className="text-[10px] text-slate-400 max-w-xs font-semibold leading-relaxed">
                                You can earn coins by registering, placing new orders, and leaving reviews on books and delivery partners!
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Confirm Delete Address Modal */}
            <ConfirmModal
                isOpen={addressToDelete !== null}
                onClose={() => setAddressToDelete(null)}
                onConfirm={confirmDeleteAddress}
                title="Delete Address"
                message="Are you sure you want to delete this address from your profile? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
            />
        </div>
    );
}
