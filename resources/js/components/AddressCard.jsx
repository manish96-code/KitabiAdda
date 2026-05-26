import React from 'react';
import { Home, Briefcase, Globe, Check, Edit3, Trash2 } from 'lucide-react';

export default function AddressCard({ address, onEdit, onDelete, onSetDefault }) {
    const getAddressTypeIcon = (type) => {
        switch (type) {
            case 'home': return <Home className="h-4.5 w-4.5 text-primary" />;
            case 'work': return <Briefcase className="h-4.5 w-4.5 text-primary" />;
            default: return <Globe className="h-4.5 w-4.5 text-primary" />;
        }
    };

    return (
        <div 
            className={`rounded-2xl bg-white border p-5 shadow-sm transition-all duration-200 flex flex-col justify-between gap-5 relative ${
                address.is_default 
                    ? 'border-primary ring-2 ring-primary/10' 
                    : 'border-slate-200/80 hover:border-slate-300'
            }`}
        >
            {/* Status badges */}
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        {getAddressTypeIcon(address.type)}
                    </div>
                    <div className="capitalize text-xs font-extrabold text-slate-800">
                        {address.type} Address
                    </div>
                </div>
                {address.is_default && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold bg-primary/10 text-primary border border-primary/25">
                        <Check className="h-3 w-3" />
                        Default
                    </span>
                )}
            </div>

            {/* Details */}
            <div className="space-y-2 text-xs">
                <div className="font-extrabold text-slate-800 flex items-center gap-1.5">
                    <span className="capitalize">{address.receiver_name}</span>
                    <span className="h-3 w-px bg-slate-300" />
                    <span className="text-slate-500 font-semibold">{address.receiver_phone}</span>
                </div>
                <p className="text-slate-600 font-semibold leading-relaxed">
                    {address.address_line_1}
                    {address.address_line_2 && `, ${address.address_line_2}`}
                    <br />
                    <span className="capitalize">{address.city}, {address.state}</span> — <span className="font-mono tracking-wide font-extrabold">{address.pincode}</span>
                </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                {!address.is_default && (
                    <button
                        onClick={() => onSetDefault(address.id)}
                        className="text-[10px] font-extrabold text-primary hover:text-primary/80 mr-auto cursor-pointer"
                    >
                        Set as Default
                    </button>
                )}
                <button
                    onClick={() => onEdit(address)}
                    className="inline-flex h-7 px-2.5 items-center justify-center gap-1 text-[10px] font-bold text-slate-500 border border-slate-200 bg-white hover:bg-slate-50 hover:text-slate-800 rounded-lg cursor-pointer transition-colors"
                    title="Edit Address"
                >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                </button>
                <button
                    onClick={() => onDelete(address.id)}
                    className="inline-flex h-7 px-2.5 items-center justify-center gap-1 text-[10px] font-bold text-rose-500 border border-rose-100 bg-white hover:bg-rose-50 hover:text-rose-600 rounded-lg cursor-pointer transition-colors"
                    title="Delete Address"
                >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                </button>
            </div>
        </div>
    );
}
