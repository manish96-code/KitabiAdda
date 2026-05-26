import React, { useState, useRef } from 'react';
import { Head, useForm, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Plus,
    Save,
    Loader2,
    Calendar,
    Camera,
    Image as ImageIcon
} from 'lucide-react';
import toast from 'react-hot-toast';
import AddressCard from '@/components/AddressCard';
import AddressForm from '@/components/AddressForm';

export default function Profile({ auth_user, addresses = [] }) {
    const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    // --- Profile Form ---
    const profileForm = useForm({
        _method: 'put',
        name: auth_user.name || '',
        email: auth_user.email || '',
        mobile: auth_user.mobile || '',
        gender: auth_user.gender || '',
        dob: auth_user.dob || '',
        profile_image: null,
    });

    const handleProfileSubmit = (e) => {
        e.preventDefault();
        profileForm.post(route('customer.profile.update'), {
            onSuccess: () => {
                profileForm.reset('profile_image');
            },
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            profileForm.setData('profile_image', file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // --- Address Form ---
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
        addressForm.reset();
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
            addressForm.put(route('customer.addresses.update', editingAddress.id), {
                onSuccess: () => {
                    setIsAddressFormOpen(false);
                },
            });
        } else {
            addressForm.post(route('customer.addresses.store'), {
                onSuccess: () => {
                    setIsAddressFormOpen(false);
                },
            });
        }
    };

    const handleDeleteAddress = (id) => {
        if (confirm('Are you sure you want to delete this address?')) {
            router.delete(route('customer.addresses.destroy', id), {
                preserveScroll: true,
            });
        }
    };

    const handleSetDefault = (id) => {
        router.post(route('customer.addresses.default', id), {}, {
            preserveScroll: true,
        });
    };

    return (
        <div className="min-h-screen bg-slate-50/50 py-10 sm:py-16">
            <Head title="My Account - KitabiAdda" />

            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                {/* ─── PAGE TITLE & WELCOME ─── */}
                <div className="flex flex-col gap-1 mb-8">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                        My Account Dashboard
                    </h1>
                    <p className="text-sm text-slate-500">
                        Hello, <span className="font-semibold text-slate-800 capitalize">{auth_user.name}</span> — Manage your profile details and shipping addresses.
                    </p>
                </div>

                {/* ─── PROFILE SECTION ─── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    {/* Profile Summary Card */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col items-center text-center space-y-4 lg:col-span-1 h-fit">
                        <div className="relative group">
                            {imagePreview || auth_user.profile_image ? (
                                <img 
                                    src={imagePreview || `/storage/${auth_user.profile_image}`} 
                                    alt="Profile" 
                                    className="h-20 w-20 rounded-full object-cover shadow-md border-2 border-white bg-white" 
                                />
                            ) : (
                                <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-primary to-primary/80 text-white flex items-center justify-center font-extrabold text-2xl shadow-md border-2 border-white">
                                    {auth_user.name.substring(0, 2).toUpperCase()}
                                </div>
                            )}
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute bottom-0 right-0 h-7 w-7 bg-white rounded-full border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-primary hover:border-primary/20 transition-colors cursor-pointer"
                                title="Change Profile Picture"
                            >
                                <Camera className="h-3.5 w-3.5" />
                            </button>
                            <input 
                                type="file" 
                                className="hidden" 
                                ref={fileInputRef} 
                                accept="image/*" 
                                onChange={handleImageChange}
                            />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-sm font-bold text-slate-800 capitalize">{auth_user.name}</h3>
                            <p className="text-xs text-slate-400 capitalize">{auth_user.role}</p>
                        </div>
                        <div className="w-full pt-4 border-t border-slate-100 space-y-2.5 text-left text-xs font-semibold text-slate-500">
                            <div className="flex items-center gap-2">
                                <Mail className="h-4 w-4 text-slate-400" />
                                <span className="truncate">{auth_user.email}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-slate-400" />
                                <span>{auth_user.mobile || 'No Phone Added'}</span>
                            </div>
                            {auth_user.dob && (
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-slate-400" />
                                    <span>{new Date(auth_user.dob).toLocaleDateString()}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Edit Form Card */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm lg:col-span-2 space-y-6">
                        <div>
                            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                                <User className="h-5 w-5 text-primary" />
                                Profile Details
                            </h2>
                            <p className="text-xs text-slate-400 mt-1">Keep your contact information and personal details up to date.</p>
                        </div>

                        <form onSubmit={handleProfileSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5">
                                {/* Full Name */}
                                <div className="sm:col-span-2">
                                    <label htmlFor="name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                        Full Name <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        id="name"
                                        type="text"
                                        value={profileForm.data.name}
                                        onChange={(e) => profileForm.setData('name', e.target.value)}
                                        className={`w-full rounded-xl border ${profileForm.errors.name ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/20'} bg-white py-2.5 px-4 text-xs text-slate-700 capitalize placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                    />
                                    {profileForm.errors.name && (
                                        <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{profileForm.errors.name}</p>
                                    )}
                                </div>

                                {/* Email */}
                                <div>
                                    <label htmlFor="email" className="block text-xs font-bold text-slate-600 mb-1.5">
                                        Email Address <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        value={profileForm.data.email}
                                        onChange={(e) => profileForm.setData('email', e.target.value)}
                                        className={`w-full rounded-xl border ${profileForm.errors.email ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/20'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                    />
                                    {profileForm.errors.email && (
                                        <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{profileForm.errors.email}</p>
                                    )}
                                </div>

                                {/* Mobile Number */}
                                <div>
                                    <label htmlFor="mobile" className="block text-xs font-bold text-slate-600 mb-1.5">
                                        Mobile Number <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        id="mobile"
                                        type="text"
                                        value={profileForm.data.mobile}
                                        onChange={(e) => profileForm.setData('mobile', e.target.value)}
                                        placeholder="e.g. 9876543210"
                                        className={`w-full rounded-xl border ${profileForm.errors.mobile ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/20'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                    />
                                    {profileForm.errors.mobile && (
                                        <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{profileForm.errors.mobile}</p>
                                    )}
                                </div>

                                {/* Date of Birth */}
                                <div>
                                    <label htmlFor="dob" className="block text-xs font-bold text-slate-600 mb-1.5">
                                        Date of Birth
                                    </label>
                                    <input
                                        id="dob"
                                        type="date"
                                        value={profileForm.data.dob}
                                        onChange={(e) => profileForm.setData('dob', e.target.value)}
                                        className={`w-full rounded-xl border ${profileForm.errors.dob ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/20'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                    />
                                    {profileForm.errors.dob && (
                                        <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{profileForm.errors.dob}</p>
                                    )}
                                </div>

                                {/* Gender */}
                                <div>
                                    <label htmlFor="gender" className="block text-xs font-bold text-slate-600 mb-1.5">
                                        Gender
                                    </label>
                                    <select
                                        id="gender"
                                        value={profileForm.data.gender}
                                        onChange={(e) => profileForm.setData('gender', e.target.value)}
                                        className={`w-full rounded-xl border ${profileForm.errors.gender ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/20'} bg-white py-2.5 px-4 text-xs font-semibold text-slate-700 transition-all duration-200 focus:ring-2 focus:outline-none cursor-pointer`}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                    {profileForm.errors.gender && (
                                        <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{profileForm.errors.gender}</p>
                                    )}
                                </div>

                                {/* Profile Image Upload Errors */}
                                {profileForm.errors.profile_image && (
                                    <div className="sm:col-span-2">
                                        <p className="text-[11px] font-semibold text-rose-500 bg-rose-50 p-2 rounded-lg border border-rose-100 flex items-center gap-1.5">
                                            <ImageIcon className="h-3.5 w-3.5" />
                                            {profileForm.errors.profile_image}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Save Button */}
                            <div className="flex items-center justify-end pt-4 border-t border-slate-100">
                                <button
                                    type="submit"
                                    disabled={profileForm.processing}
                                    className="inline-flex h-9 px-5 items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
                </div>

                {/* ─── ADDRESS BOOK SECTION ─── */}
                <div className="border-t border-slate-200/80 pt-10 space-y-6">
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
                                    <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                                        <MapPin className="h-5 w-5 text-primary" />
                                        Address Book
                                    </h2>
                                    <p className="text-xs text-slate-400 mt-1">Configure your default shipping locations.</p>
                                </div>
                                <button
                                    onClick={openAddForm}
                                    className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 hover:bg-primary/90 transition-all duration-200 cursor-pointer"
                                >
                                    <Plus className="h-4 w-4" />
                                    <span>Add Address</span>
                                </button>
                            </div>

                            {/* List */}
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
                                <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
                                    <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                        <MapPin className="h-8 w-8 text-primary" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <h3 className="text-sm font-bold text-slate-700">No addresses saved yet</h3>
                                        <p className="text-xs text-slate-400 max-w-sm">
                                            Save your home or office delivery addresses to make checkouts fast and seamless.
                                        </p>
                                    </div>
                                    <button
                                        onClick={openAddForm}
                                        className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 hover:bg-primary/90 transition-all duration-200 cursor-pointer"
                                    >
                                        <Plus className="h-4 w-4" />
                                        <span>Add Your First Address</span>
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

Profile.layout = (page) => <AppLayout children={page} />;
