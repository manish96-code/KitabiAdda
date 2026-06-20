import React from 'react';
import { Home, Briefcase, Globe, Home as HouseIcon, Briefcase as OfficeIcon, Pencil, Trash2 } from 'lucide-react';

export default function AddressCard({ address, onEdit, onDelete, onSetDefault }) {
    const getAddressTypeIcon = (type) => {
        switch (type) {
            case 'home': return <HouseIcon className="h-4.5 w-4.5 text-indigo-600" />;
            case 'work': return <OfficeIcon className="h-4.5 w-4.5 text-indigo-600" />;
            default: return <Globe className="h-4.5 w-4.5 text-indigo-600" />;
        }
    };

    return (
        <div
            className={`rounded-lg border p-5 flex flex-col justify-between gap-4 transition-all duration-300 ${address.is_default
                    ? 'border-indigo-200 bg-indigo-50/15 shadow-2xs'
                    : 'border-slate-200 bg-white hover:border-slate-300 shadow-3xs'
                }`}
        >
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                    {getAddressTypeIcon(address.type)}
                    <span className="capitalize text-xs font-bold text-slate-800">
                        {address.type === 'work'
                            ? 'Office Address'
                            : address.type === 'other'
                                ? 'Other Address'
                                : 'Home Address'}
                    </span>
                </div>
                {address.is_default ? (
                    <span className="text-[9px] font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">
                        PRIMARY
                    </span>
                ) : (
                    <button
                        onClick={() => onSetDefault(address.id)}
                        className="text-[9px] font-extrabold text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer"
                    >
                        SET DEFAULT
                    </button>
                )}
            </div>

            <div className="text-xs text-slate-600 space-y-1 font-medium leading-relaxed">
                <p className="font-bold text-slate-800 capitalize">{address.receiver_name}</p>
                <p className="text-slate-500 font-semibold">{address.receiver_phone}</p>
                <div className="h-0.5" />
                <p className="text-slate-600 font-medium">
                    {address.address_line_1}
                    {address.address_line_2 && `, ${address.address_line_2}`}
                </p>
                <p className="capitalize">
                    {address.city}, {address.state} — <span className="font-mono font-bold">{address.pincode}</span>
                </p>
            </div>

            {/* Links at the bottom */}
            <div className="flex gap-3 mt-2 pt-2 border-t border-slate-100">
                <button
                    onClick={() => onEdit(address)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50/60 rounded-md transition duration-200 cursor-pointer"
                    title="Edit Address"
                    aria-label="Edit Address"
                >
                    <Pencil className="h-4 w-4" />
                </button>
                <button
                    onClick={() => onDelete(address.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50/60 rounded-md transition duration-200 cursor-pointer"
                    title="Remove Address"
                    aria-label="Remove Address"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}
