import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../layouts/AdminLayout';
import { ArrowLeft, User, Save, Loader2 } from 'lucide-react';

export default function Edit({ customer }) {
    const { data, setData, put, processing, errors } = useForm({
        name:   customer.name   ?? '',
        email:  customer.email  ?? '',
        mobile: customer.mobile ?? '',
        gender: customer.gender ?? '',
        dob:    customer.dob    ?? '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.customers.update', customer.id));
    };

    const inputClass = (field) =>
        `w-full rounded-lg border py-2.5 px-3.5 text-sm text-slate-800 placeholder-slate-400 transition-all focus:ring-4 focus:outline-none bg-white ${
            errors[field]
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
                : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10'
        }`;

    const labelClass = 'block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5';

    return (
        <div className="space-y-6">
            <Head title={`Edit Customer — ${customer.name}`} />

            {/* ── Page Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 gap-4">
                <div className="space-y-1">
                    <Link
                        href={route('admin.customers.show', customer.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Profile
                    </Link>
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <User className="h-5 w-5 text-indigo-500" />
                        Edit Customer Profile
                    </h2>
                    <p className="text-xs text-slate-400">
                        Editing: <span className="font-bold text-slate-600">{customer.name}</span>
                        {' '}— ID <span className="font-mono font-bold text-slate-500">#{customer.id}</span>
                    </p>
                </div>
            </div>

            {/* ── Form Card ── */}
            <div className="max-w-xl">
                <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="p-6 space-y-5">

                        {/* Full Name */}
                        <div>
                            <label htmlFor="cust-name" className={labelClass}>Full Name</label>
                            <input
                                id="cust-name"
                                type="text"
                                value={data.name}
                                onChange={e => setData('name', e.target.value)}
                                placeholder="Customer full name"
                                className={`${inputClass('name')} capitalize`}
                            />
                            {errors.name && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.name}</p>}
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="cust-email" className={labelClass}>Email Address</label>
                            <input
                                id="cust-email"
                                type="email"
                                value={data.email}
                                onChange={e => setData('email', e.target.value)}
                                placeholder="customer@example.com"
                                className={inputClass('email')}
                            />
                            {errors.email && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.email}</p>}
                        </div>

                        {/* Mobile */}
                        <div>
                            <label htmlFor="cust-mobile" className={labelClass}>Mobile Number</label>
                            <input
                                id="cust-mobile"
                                type="tel"
                                value={data.mobile}
                                onChange={e => {
                                    const val = e.target.value.replace(/\D/g, '');
                                    if (val.length <= 10) setData('mobile', val);
                                }}
                                placeholder="10-digit mobile number"
                                maxLength={10}
                                className={inputClass('mobile')}
                            />
                            {errors.mobile && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.mobile}</p>}
                        </div>

                        {/* Gender */}
                        <div>
                            <label htmlFor="cust-gender" className={labelClass}>Gender</label>
                            <select
                                id="cust-gender"
                                value={data.gender}
                                onChange={e => setData('gender', e.target.value)}
                                className={inputClass('gender')}
                            >
                                <option value="">Select gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                            {errors.gender && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.gender}</p>}
                        </div>

                        {/* Date of Birth */}
                        <div>
                            <label htmlFor="cust-dob" className={labelClass}>Date of Birth</label>
                            <input
                                id="cust-dob"
                                type="date"
                                value={data.dob}
                                onChange={e => setData('dob', e.target.value)}
                                className={inputClass('dob')}
                            />
                            {errors.dob && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.dob}</p>}
                        </div>
                    </div>

                    {/* ── Footer Actions ── */}
                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
                        <Link
                            href={route('admin.customers.show', customer.id)}
                            className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-500/20 hover:bg-indigo-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                        >
                            {processing ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                                <Save className="h-3.5 w-3.5" />
                            )}
                            {processing ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

Edit.layout = (page) => <AdminLayout children={page} />;
