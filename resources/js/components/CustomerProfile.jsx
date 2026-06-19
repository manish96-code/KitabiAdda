import React, { useState, useRef } from 'react';
import { useForm, router } from '@inertiajs/react';
import {
    User, Mail, Phone, MapPin, Plus, Save, Loader2,
    Calendar, Camera, Image as ImageIcon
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
                onSuccess: () => setIsAddressFormOpen(false),
            });
        } else {
            addressForm.post(addressRoutes.store, {
                onSuccess: () => setIsAddressFormOpen(false),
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
                onSuccess: () => setAddressToDelete(null),
            });
        }
    };

    const handleSetDefault = (id) => {
        router.post(addressRoutes.setDefault(id), {}, {
            preserveScroll: true,
        });
    };

    return (
        <div className="space-y-8">

            {/* PROFILE SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left: Profile Summary Card */}
                <div className="bg-white rounded-lg border border-slate-200/80 p-6 flex flex-col items-center text-center space-y-4 lg:col-span-1 h-fit">
                    {/* Avatar */}
                    <div className="relative group">
                         {showProfileImage && (imagePreview || customer.profile_image) ? (
                             <img
                                 src={imagePreview || `/storage/${customer.profile_image}`}
                                 alt="Profile"
                                 className="h-20 w-20 rounded-full object-cover border border-slate-200 bg-white"
                             />
                         ) : (
                             <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-400 text-white flex items-center justify-center font-extrabold text-2xl border border-white">
                                 {initials}
                             </div>
                         )}
                        {showProfileImage && (
                            <>
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute bottom-0 right-0 h-7 w-7 bg-white rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:border-indigo-200 transition-colors cursor-pointer"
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
                            </>
                        )}
                    </div>

                    {/* Name & Role */}
                    <div className="space-y-1">
                        <h3 className="text-sm font-bold text-slate-800 capitalize">{customer.name}</h3>
                        {customer.role && (
                            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-[9px] font-bold text-indigo-700 uppercase tracking-wider">
                                {customer.role}
                            </span>
                        )}
                    </div>

                    {/* Contact Info */}
                    <div className="w-full pt-4 border-t border-slate-100 space-y-2.5 text-left text-xs font-semibold text-slate-500">
                        <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                            <span className="truncate break-all">{customer.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                            <span>{customer.mobile || 'Not provided'}</span>
                        </div>
                        {customer.gender && (
                            <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-slate-400 shrink-0" />
                                <span className="capitalize">{customer.gender}</span>
                            </div>
                        )}
                        {customer.dob && (
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                                <span>
                                    {new Date(customer.dob).toLocaleDateString('en-IN', {
                                        year: 'numeric', month: 'short', day: 'numeric',
                                    })}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Right: Edit Form Card ── */}
                <div className="bg-white rounded-lg border border-slate-200/80 p-6 sm:p-8 lg:col-span-2 space-y-6">
                    <div>
                        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                            <User className="h-5 w-5 text-indigo-500" />
                            Profile Details
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">Keep contact information and personal details up to date.</p>
                    </div>

                    <form onSubmit={handleProfileSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5">
                            {/* Full Name */}
                            <div className="sm:col-span-2">
                                <label htmlFor="cp-name" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Full Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="cp-name"
                                    type="text"
                                    value={profileForm.data.name}
                                    onChange={(e) => profileForm.setData('name', e.target.value)}
                                    className={`w-full rounded-lg border ${profileForm.errors.name ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'} bg-white py-2.5 px-4 text-xs text-slate-700 capitalize placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                />
                                {profileForm.errors.name && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{profileForm.errors.name}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <label htmlFor="cp-email" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Email Address <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="cp-email"
                                    type="email"
                                    value={profileForm.data.email}
                                    onChange={(e) => profileForm.setData('email', e.target.value)}
                                    className={`w-full rounded-lg border ${profileForm.errors.email ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                />
                                {profileForm.errors.email && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{profileForm.errors.email}</p>
                                )}
                            </div>

                            {/* Mobile */}
                            <div>
                                <label htmlFor="cp-mobile" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Mobile Number <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="cp-mobile"
                                    type="text"
                                    value={profileForm.data.mobile}
                                    onChange={(e) => profileForm.setData('mobile', e.target.value)}
                                    placeholder="e.g. 9876543210"
                                    className={`w-full rounded-lg border ${profileForm.errors.mobile ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                />
                                {profileForm.errors.mobile && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{profileForm.errors.mobile}</p>
                                )}
                            </div>

                            {/* Date of Birth */}
                            <div>
                                <label htmlFor="cp-dob" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Date of Birth
                                </label>
                                <input
                                    id="cp-dob"
                                    type="date"
                                    value={profileForm.data.dob}
                                    onChange={(e) => profileForm.setData('dob', e.target.value)}
                                    className={`w-full rounded-lg border ${profileForm.errors.dob ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                                />
                                {profileForm.errors.dob && (
                                    <p className="mt-1.5 text-[11px] font-semibold text-rose-500">{profileForm.errors.dob}</p>
                                )}
                            </div>

                            {/* Gender */}
                            <div>
                                <label htmlFor="cp-gender" className="block text-xs font-bold text-slate-600 mb-1.5">
                                    Gender
                                </label>
                                <select
                                    id="cp-gender"
                                    value={profileForm.data.gender}
                                    onChange={(e) => profileForm.setData('gender', e.target.value)}
                                    className={`w-full rounded-lg border ${profileForm.errors.gender ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'} bg-white py-2.5 px-4 text-xs font-semibold text-slate-700 transition-all duration-200 focus:ring-2 focus:outline-none cursor-pointer`}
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
                            {showProfileImage && profileForm.errors.profile_image && (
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
                                 className="inline-flex h-9 px-5 items-center justify-center gap-2 rounded-md bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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

            {/* ADDRESS SECTION */}
            {canManageAddresses && addressRoutes ? (
                /*  Editable address section (Customer)  */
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
                                        <MapPin className="h-5 w-5 text-indigo-500" />
                                        Address Book
                                    </h2>
                                    <p className="text-xs text-slate-400 mt-1">Configure your default shipping locations.</p>
                                </div>
                                 <button
                                     onClick={openAddForm}
                                     className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-md bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition-all duration-200 cursor-pointer"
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
                                <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 bg-white rounded-lg border border-slate-200/80">
                                    <div className="h-16 w-16 rounded-lg bg-indigo-50 flex items-center justify-center border border-indigo-100">
                                        <MapPin className="h-8 w-8 text-indigo-500" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <h3 className="text-sm font-bold text-slate-700">No addresses saved yet</h3>
                                        <p className="text-xs text-slate-400 max-w-sm">
                                            Save your home or office delivery addresses to make checkouts fast and seamless.
                                        </p>
                                    </div>
                                     <button
                                         onClick={openAddForm}
                                         className="inline-flex h-9 px-4 items-center justify-center gap-1.5 rounded-md bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition-all duration-200 cursor-pointer"
                                     >
                                        <Plus className="h-4 w-4" />
                                        <span>Add Your First Address</span>
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            ) : addresses && addresses.length > 0 && (
                /* Read‑only address display (Admin) */
                <div className="border-t border-slate-200/80 pt-8">
                    <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
                        <h3 className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                            <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                            Saved Addresses
                        </h3>
                        <div className="space-y-3">
                            {addresses.map((addr) => (
                                <div key={addr.id} className="text-[11px] text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-3 border border-slate-100">
                                    <p className="font-bold text-slate-800 capitalize">{addr.receiver_name}</p>
                                    <p className="text-slate-500">{addr.receiver_phone}</p>
                                    <p className="text-slate-600 mt-1">
                                        {addr.address_line_1}
                                        {addr.address_line_2 && `, ${addr.address_line_2}`}
                                    </p>
                                    <p className="capitalize">
                                        {addr.city}, {addr.state} — <span className="font-mono font-bold">{addr.pincode}</span>
                                    </p>
                                    {addr.is_default && (
                                        <span className="mt-1.5 inline-block text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">
                                            Default
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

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
