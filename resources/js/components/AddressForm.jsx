import React from 'react';
import { MapPin, PlusCircle, Loader2 } from 'lucide-react';
import usePincodeAutofill from '@/hooks/usePincodeAutofill';

export default function AddressForm({ form, onSubmit, onCancel, editingAddress }) {
    const { data, setData, errors, processing, setError, clearErrors } = form;

    // Auto-fill city/state based on pincode input
    usePincodeAutofill({
        pincode: data.pincode,
        initialPincode: editingAddress?.pincode,
        city: data.city,
        state: data.state,
        setData,
        setError,
        clearErrors
    });

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6 animate-scale-up">
            <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    {editingAddress ? 'Update Delivery Address' : 'Add New Address'}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                    {editingAddress 
                        ? `Modify details for "${data.receiver_name}" shipping address.`
                        : 'Configure a new shipping location for your orders.'
                    }
                </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Recipient Name */}
                    <div className="sm:col-span-2">
                        <label htmlFor="receiver_name" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                            Recipient Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                            id="receiver_name"
                            type="text"
                            value={data.receiver_name}
                            onChange={(e) => setData('receiver_name', e.target.value)}
                            placeholder="e.g. Manish Kumar"
                            className={`w-full rounded-xl border ${errors.receiver_name ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/20'} bg-white py-2.5 px-4 text-xs text-slate-700 capitalize placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                        />
                        {errors.receiver_name && (
                            <p className="mt-1.5 text-[10px] font-semibold text-rose-500">{errors.receiver_name}</p>
                        )}
                    </div>

                    {/* Recipient Phone */}
                    <div className="sm:col-span-2">
                        <label htmlFor="receiver_phone" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                            Recipient Contact Mobile <span className="text-rose-500">*</span>
                        </label>
                        <input
                            id="receiver_phone"
                            type="text"
                            value={data.receiver_phone}
                            onChange={(e) => setData('receiver_phone', e.target.value)}
                            placeholder="10 digit mobile number"
                            className={`w-full rounded-xl border ${errors.receiver_phone ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/20'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                        />
                        {errors.receiver_phone && (
                            <p className="mt-1.5 text-[10px] font-semibold text-rose-500">{errors.receiver_phone}</p>
                        )}
                    </div>

                    {/* Address Line 1 */}
                    <div className="sm:col-span-2">
                        <label htmlFor="address_line_1" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                            Flat / House / Street Details <span className="text-rose-500">*</span>
                        </label>
                        <input
                            id="address_line_1"
                            type="text"
                            value={data.address_line_1}
                            onChange={(e) => setData('address_line_1', e.target.value)}
                            placeholder="e.g. House 41, Sector 12"
                            className={`w-full rounded-xl border ${errors.address_line_1 ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/20'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none capitalize`}
                        />
                        {errors.address_line_1 && (
                            <p className="mt-1.5 text-[10px] font-semibold text-rose-500">{errors.address_line_1}</p>
                        )}
                    </div>

                    {/* Address Line 2 */}
                    <div className="sm:col-span-2">
                        <label htmlFor="address_line_2" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                            Area / Colony / Landmark
                        </label>
                        <input
                            id="address_line_2"
                            type="text"
                            value={data.address_line_2}
                            onChange={(e) => setData('address_line_2', e.target.value)}
                            placeholder="e.g. Near Shiv Mandir (Optional)"
                            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none capitalize"
                        />
                    </div>

                    {/* Pincode */}
                    <div>
                        <label htmlFor="pincode" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                            Pincode <span className="text-rose-500">*</span>
                        </label>
                        <input
                            id="pincode"
                            type="text"
                            maxLength={6}
                            value={data.pincode}
                            onChange={(e) => setData('pincode', e.target.value)}
                            placeholder="6 digit pincode"
                            className={`w-full rounded-xl border ${errors.pincode ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/20'} bg-white py-2.5 px-4 text-xs text-slate-700 placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none font-mono`}
                        />
                        {errors.pincode && (
                            <p className="mt-1.5 text-[10px] font-semibold text-rose-500">{errors.pincode}</p>
                        )}
                    </div>

                    {/* City */}
                    <div>
                        <label htmlFor="city" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                            City <span className="text-rose-500">*</span>
                        </label>
                        <input
                            id="city"
                            type="text"
                            value={data.city}
                            onChange={(e) => setData('city', e.target.value)}
                            placeholder="e.g. Noida"
                            className={`w-full rounded-xl border ${errors.city ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/20'} bg-white py-2.5 px-4 text-xs text-slate-700 capitalize placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                        />
                        {errors.city && (
                            <p className="mt-1.5 text-[10px] font-semibold text-rose-500">{errors.city}</p>
                        )}
                    </div>

                    {/* State */}
                    <div>
                        <label htmlFor="state" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                            State <span className="text-rose-500">*</span>
                        </label>
                        <input
                            id="state"
                            type="text"
                            value={data.state}
                            onChange={(e) => setData('state', e.target.value)}
                            placeholder="e.g. Uttar Pradesh"
                            className={`w-full rounded-xl border ${errors.state ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-200 focus:border-primary focus:ring-primary/20'} bg-white py-2.5 px-4 text-xs text-slate-700 capitalize placeholder-slate-400 transition-all duration-200 focus:ring-2 focus:outline-none`}
                        />
                        {errors.state && (
                            <p className="mt-1.5 text-[10px] font-semibold text-rose-500">{errors.state}</p>
                        )}
                    </div>

                    {/* Address Type */}
                    <div>
                        <label htmlFor="type" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                            Address Type <span className="text-rose-500">*</span>
                        </label>
                        <select
                            id="type"
                            value={data.type}
                            onChange={(e) => setData('type', e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-4 text-xs font-semibold text-slate-700 transition-all duration-200 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none cursor-pointer"
                        >
                            <option value="home">Home</option>
                            <option value="work">Work (Office)</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    {/* Set as Default Checkbox */}
                    <div className="sm:col-span-2 flex items-center gap-2 pt-2">
                        <input
                            id="is_default"
                            type="checkbox"
                            checked={data.is_default}
                            onChange={(e) => setData('is_default', e.target.checked)}
                            className="rounded border-slate-300 text-primary focus:ring-primary/20 h-4 w-4 cursor-pointer"
                        />
                        <label htmlFor="is_default" className="text-xs font-bold text-slate-600 select-none cursor-pointer">
                            Set as default shipping address
                        </label>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="inline-flex h-9 px-4 items-center justify-center rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all duration-200 cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex h-9 px-5 items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-white shadow-md shadow-primary/20 hover:shadow-primary/35 hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                        {processing ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <PlusCircle className="h-4 w-4" />
                        )}
                        <span>{processing ? 'Saving...' : editingAddress ? 'Update Address' : 'Save Address'}</span>
                    </button>
                </div>
            </form>
        </div>
    );
}
