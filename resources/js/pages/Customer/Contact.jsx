import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { 
    Mail, Phone, MapPin, Send, Loader2, Info,
    MessageSquare, Globe, Heart, BookOpen
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import toast from 'react-hot-toast';

export default function Contact() {
    const { auth } = usePage().props;
    const { data, setData, post, processing, errors, reset } = useForm({
        name: auth?.user?.name || '',
        email: auth?.user?.email || '',
        subject: '',
        message: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('contact.submit'), {
            onSuccess: () => {
                reset();
            }
        });
    };

    return (
        <div className="min-h-screen bg-[#fcfbf7] pb-20 paper-grain">
            <Head title="Contact Us - KitabiAdda" />

            {/* Hero banner */}
            <div className="relative overflow-hidden bg-slate-900 text-white py-16 sm:py-24 px-4 border-b border-slate-800">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_50%)] pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.06),transparent_50%)] pointer-events-none" />
                <div className="absolute -top-12 -left-12 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-5xl mx-auto text-center space-y-4 relative z-10">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-4 py-1.5 text-xs font-bold text-primary backdrop-blur-sm tracking-wider uppercase">
                        <MessageSquare className="h-3.5 w-3.5 text-primary" />
                        <span>Get In Touch</span>
                    </div>

                    <h1 
                        className="text-4xl sm:text-5xl font-black tracking-tight text-white max-w-4xl mx-auto font-serif"
                    >
                        Let's start a literary conversation.
                    </h1>

                    <p className="max-w-xl mx-auto text-xs sm:text-sm text-slate-400 font-medium leading-relaxed">
                        Questions, feedback, or custom library curation requests? Reach out and we'll reply within 24 hours.
                    </p>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-10 sm:-mt-12 relative z-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    
                    {/* LEFT COLUMN: Message Form */}
                    <form 
                        onSubmit={handleSubmit}
                        className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-100/50 p-6 sm:p-8 space-y-5"
                    >
                        <h2 className="text-base font-extrabold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2 font-serif">
                            Send Us A Message
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Full Name</label>
                                <input 
                                    type="text"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                    placeholder="Enter your name"
                                    className="w-full h-10 px-3 rounded-lg border border-slate-200 focus:border-indigo-500 focus:outline-none text-xs font-semibold text-slate-800 bg-slate-50/50 capitalize"
                                />
                                {errors.name && <p className="text-[10px] text-rose-500 font-bold">{errors.name}</p>}
                            </div>

                            {/* Email Address */}
                            <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Email Address</label>
                                <input 
                                    type="email"
                                    value={data.email}
                                    onChange={e => setData('email', e.target.value)}
                                    placeholder="your@email.com"
                                    className="w-full h-10 px-3 rounded-lg border border-slate-200 focus:border-indigo-500 focus:outline-none text-xs font-semibold text-slate-800 bg-slate-50/50"
                                />
                                {errors.email && <p className="text-[10px] text-rose-500 font-bold">{errors.email}</p>}
                            </div>
                        </div>

                        {/* Subject */}
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Subject</label>
                            <input 
                                type="text"
                                value={data.subject}
                                onChange={e => {
                                    const val = e.target.value;
                                    setData('subject', val.charAt(0).toUpperCase() + val.slice(1));
                                }}
                                placeholder="What is this regarding?"
                                className="w-full h-10 px-3 rounded-lg border border-slate-200 focus:border-indigo-500 focus:outline-none text-xs font-semibold text-slate-800 bg-slate-50/50"
                            />
                            {errors.subject && <p className="text-[10px] text-rose-500 font-bold">{errors.subject}</p>}
                        </div>

                        {/* Message */}
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Message</label>
                            <textarea 
                                rows={5}
                                value={data.message}
                                onChange={e => {
                                    const val = e.target.value;
                                    setData('message', val.charAt(0).toUpperCase() + val.slice(1));
                                }}
                                placeholder="Type your message details here..."
                                className="w-full p-3 rounded-lg border border-slate-200 focus:border-indigo-500 focus:outline-none text-xs font-semibold text-slate-800 bg-slate-50/50 resize-none leading-relaxed"
                            />
                            {errors.message && <p className="text-[10px] text-rose-500 font-bold">{errors.message}</p>}
                        </div>

                        {/* Submit Button */}
                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition duration-200 cursor-pointer shadow-md shadow-indigo-500/10 active:scale-98 disabled:opacity-50"
                            >
                                {processing ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Send className="h-4 w-4" />
                                )}
                                <span>{processing ? 'Sending...' : 'Send Message'}</span>
                            </button>
                        </div>
                    </form>

                    {/* RIGHT COLUMN: Contact Details */}
                    <div className="lg:col-span-5 space-y-6">
                        
                        {/* Get in touch Card */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-100/50 p-6 space-y-5">
                            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider border-b border-slate-100 pb-3 flex items-center gap-2 font-serif">
                                Contact Coordinates
                            </h3>

                            <div className="space-y-4 text-xs font-semibold text-slate-700">
                                {/* Email */}
                                <div className="flex gap-3.5 items-start">
                                    <div className="h-8 w-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                                        <Mail className="h-4 w-4" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <p className="text-[10px] text-slate-400 uppercase tracking-wider leading-none">Email Support</p>
                                        <a href="mailto:support@kitabiadda.test" className="text-slate-800 hover:text-indigo-600 hover:underline">
                                            support@kitabiadda.test
                                        </a>
                                    </div>
                                </div>

                                {/* Phone */}
                                <div className="flex gap-3.5 items-start">
                                    <div className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                                        <Phone className="h-4 w-4" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <p className="text-[10px] text-slate-400 uppercase tracking-wider leading-none">Phone Hotline</p>
                                        <a href="tel:+919876543210" className="text-slate-800 hover:text-indigo-600 hover:underline">
                                            +91 98765 43210
                                        </a>
                                    </div>
                                </div>

                                {/* Office Address */}
                                <div className="flex gap-3.5 items-start">
                                    <div className="h-8 w-8 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0">
                                        <MapPin className="h-4 w-4" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <p className="text-[10px] text-slate-400 uppercase tracking-wider leading-none">Office Address</p>
                                        <p className="text-slate-800 leading-relaxed font-semibold">
                                            KitabiAdda HQ, Thana Chowk Area,<br />
                                            Purnea, Bihar — 854301
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Looking for books card */}
                        <div className="bg-[#0c142c] border border-slate-950 rounded-2xl p-6 text-white space-y-4 shadow-xs relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-indigo-500/10 blur-2xl -mr-10 -mt-10" />
                            <div className="space-y-1 relative z-10">
                                <span className="text-[8px] tracking-widest font-black uppercase text-amber-400">Library Support</span>
                                <h3 className="text-sm font-bold font-serif leading-tight">Looking to list your books?</h3>
                                <p className="text-[10px] text-slate-300 leading-relaxed font-semibold">
                                    Register as an independent seller today to sell your new, pre-owned, or rare collector's edition books.
                                </p>
                            </div>
                            <Link 
                                href={route('seller.register')}
                                className="relative z-10 w-full inline-flex h-9 items-center justify-center bg-white hover:bg-slate-100 text-slate-900 rounded-lg text-xs font-bold transition duration-200 cursor-pointer shadow-xs"
                            >
                                Start Selling
                            </Link>
                        </div>
                    </div>

                </div>

                {/* Map Section */}
                <div className="mt-12 rounded-2xl overflow-hidden border border-slate-200 shadow-md">
                    <div className="bg-slate-900 text-white px-4 py-3 flex items-center gap-2 text-xs font-bold border-b border-slate-950">
                        <Globe className="h-4 w-4 text-indigo-400" />
                        <span>Our Location (Purnia, Bihar)</span>
                    </div>
                    <div className="h-80 w-full relative">
                        <iframe
                            title="KitabiAdda Location Map"
                            src="https://maps.google.com/maps?q=Thana%20Chowk%2C%20Purnea%2C%20Bihar%20854301&t=&z=16&ie=UTF8&iwloc=&output=embed"
                            width="100%"
                            height="100%"
                            style={{ border: 0, filter: 'grayscale(0.1) contrast(1.05)' }}
                            allowFullScreen=""
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            className="absolute inset-0"
                        ></iframe>
                    </div>
                </div>

            </div>
        </div>
    );
}

Contact.layout = (page) => <AppLayout children={page} />;
