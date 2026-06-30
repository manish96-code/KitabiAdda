import React, { useState, useEffect } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import Searchbar from '@/components/Searchbar';
import PageHeader from '@/components/PageHeader';
import { Link, router } from '@inertiajs/react';
import {
    Mail, User, Trash2, Eye, Calendar, MessageSquare
} from 'lucide-react';
import Pagination from '@/components/Pagination';
import toast from 'react-hot-toast';
import ConfirmModal from '@/Components/ConfirmModal';

const MessagesIndex = ({ messages = { data: [], links: [], current_page: 1, last_page: 1, total: 0 }, filters = {}, stats = { totalCount: 0, unreadCount: 0 } }) => {
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [messageToDelete, setMessageToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [isReplying, setIsReplying] = useState(false);

    // --- Server-side Search ---
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(route('admin.messages.index'), {
                search: searchQuery || undefined,
            }, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 400);
        return () => clearTimeout(timeout);
    }, [searchQuery]);

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleToggleRead = (id) => {
        router.post(route('admin.messages.toggleRead', id), {}, {
            preserveScroll: true
        });
    };

    const handleDeleteClick = (msg) => {
        setMessageToDelete(msg);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!messageToDelete) return;
        setIsDeleting(true);
        router.delete(route('admin.messages.delete', messageToDelete.id), {
            preserveScroll: true,
            onSuccess: () => {
                setIsDeleteModalOpen(false);
                setMessageToDelete(null);
                if (selectedMessage && selectedMessage.id === messageToDelete.id) {
                    setSelectedMessage(null);
                }
            },
            onFinish: () => {
                setIsDeleting(false);
            }
        });
    };

    const openMessageModal = (msg) => {
        setSelectedMessage(msg);
        if (!msg.is_read) {
            handleToggleRead(msg.id);
        }
    };

    const handleCloseModal = () => {
        setSelectedMessage(null);
        setReplyText('');
    };

    const handleSendReply = (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;

        setIsReplying(true);
        router.post(route('admin.messages.reply', selectedMessage.id), {
            reply: replyText
        }, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Reply sent successfully!');
                setSelectedMessage(prev => ({
                    ...prev,
                    reply: replyText,
                    replied_at: new Date().toISOString()
                }));
                setReplyText('');
            },
            onFinish: () => {
                setIsReplying(false);
            }
        });
    };

    return (
        <div className="space-y-4 animate-fade-in">
            {/* ─── TITLE SECTION ─── */}
            <PageHeader
                title="Customer Support Queries"
                subtitle="Manage and respond to support messages, suggestions, and queries sent via the contact page."
            />

            {/* ─── QUICK METRICS GRID ─── */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-400 capitalize tracking-wider">Total Received Messages</span>
                    <h3 className="text-lg font-bold text-slate-800 mt-1">{stats.totalCount} Messages</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
                    <span className="text-[10px] font-bold text-indigo-500 capitalize tracking-wider">Unread Queries</span>
                    <h3 className="text-lg font-bold text-indigo-600 mt-1">{stats.unreadCount} Messages</h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
                    <span className="text-[10px] font-bold text-emerald-500 capitalize tracking-wider">Status Overview</span>
                    <h3 className="text-lg font-bold text-emerald-600 mt-1">
                        {stats.totalCount - stats.unreadCount} Read / Resolved
                    </h3>
                </div>
            </div>

            {/* ─── FILTER CONTROL BAR ─── */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">
                        Matches Found: <span className="text-primary">{messages.total}</span>
                    </span>
                </div>

                <Searchbar
                    placeholder="Search queries by sender, email, subject..."
                    value={searchQuery}
                    onChange={setSearchQuery}
                    onClear={() => setSearchQuery('')}
                    className="relative max-w-xs w-full"
                />
            </div>

            {/* ─── TABLE VIEW ─── */}
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/50 text-[10px] font-bold text-slate-400 capitalize">
                                <th className="px-4 py-3">Sender Details</th>
                                <th className="px-4 py-3">Subject & Sneak Peek</th>
                                <th className="px-4 py-3">Received At</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                            {messages.data.length > 0 ? (
                                messages.data.map((msg) => (
                                    <tr key={msg.id} className={`hover:bg-slate-50/30 transition-colors ${!msg.is_read ? 'bg-indigo-50/10 font-medium' : ''}`}>
                                        <td className="px-4 py-3">
                                            <div>
                                                <p className={`text-slate-800 text-sm ${!msg.is_read ? 'font-bold' : 'font-semibold'}`}>{msg.name}</p>
                                                <a href={`mailto:${msg.email}`} className="text-[10px] text-slate-450 hover:underline hover:text-indigo-600">
                                                    {msg.email}
                                                </a>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 max-w-xs">
                                            <p className={`text-slate-850 truncate ${!msg.is_read ? 'font-bold' : ''}`}>{msg.subject}</p>
                                            <p className="text-[11px] text-slate-400 truncate mt-0.5">{msg.message}</p>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                                            <div className="flex items-center gap-1.5">
                                                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                                <span>{formatDate(msg.created_at)}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <button
                                                onClick={() => handleToggleRead(msg.id)}
                                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${msg.is_read
                                                        ? 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                                        : 'bg-indigo-50 text-indigo-600 border border-indigo-150 hover:bg-indigo-100/70'
                                                    }`}
                                            >
                                                {msg.is_read ? 'Read' : 'New / Unread'}
                                            </button>
                                        </td>
                                        <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                                            <button
                                                onClick={() => openMessageModal(msg)}
                                                className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-650 hover:bg-slate-50 shadow-3xs cursor-pointer hover:border-slate-300"
                                                title="View message details"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteClick(msg)}
                                                className="inline-flex h-7 w-7 items-center justify-center rounded border border-rose-100 bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-250 shadow-3xs cursor-pointer"
                                                title="Delete query permanently"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-4 py-12 text-center text-slate-400">
                                        <div className="max-w-xs mx-auto space-y-2">
                                            <Mail className="h-8 w-8 text-slate-300 mx-auto" />
                                            <p className="text-sm font-bold text-slate-650">No support messages found</p>
                                            <p className="text-[11px] text-slate-400">Queries submitted via the Contact form will be listed here.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {messages.last_page > 1 && (
                    <div className="border-t border-slate-200 px-4 py-3 bg-slate-50/50">
                        <Pagination links={messages.links} />
                    </div>
                )}
            </div>

            {/* ─── DETAIL MESSAGE MODAL ─── */}
            {selectedMessage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
                    <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-2xl p-6 sm:p-7 space-y-4 animate-scale-up">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5 font-serif">
                                <MessageSquare className="h-4.5 w-4.5 text-indigo-600" />
                                Message Details
                            </h3>
                            <button
                                onClick={handleCloseModal}
                                className="text-slate-400 hover:text-slate-600 text-xs font-bold px-2.5 py-1 rounded hover:bg-slate-100 transition-all cursor-pointer"
                            >
                                Close
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Sender Name</span>
                                <p className="font-bold text-slate-700 mt-0.5">{selectedMessage.name}</p>
                            </div>
                            <div>
                                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Email Address</span>
                                <p className="font-bold text-slate-700 mt-0.5">
                                    <a href={`mailto:${selectedMessage.email}`} className="text-indigo-600 hover:underline">
                                        {selectedMessage.email}
                                    </a>
                                </p>
                            </div>
                        </div>

                        <div>
                            <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Subject</span>
                            <p className="font-bold text-slate-800 text-xs mt-0.5 bg-slate-50 border border-slate-100 rounded px-2.5 py-1.5">{selectedMessage.subject}</p>
                        </div>

                        <div className="space-y-1">
                            <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Full Message Query</span>
                            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-slate-700 text-xs leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap">
                                {selectedMessage.message}
                            </div>
                        </div>

                        {/* Admin Reply Area */}
                        {selectedMessage.reply ? (
                            <div className="bg-indigo-50/50 border border-indigo-100 rounded-lg p-3 text-slate-700 text-xs space-y-1 animate-fade-in">
                                <span className="text-[9px] font-black uppercase text-indigo-600 tracking-wider">Your Reply</span>
                                <p className="font-semibold text-slate-800 leading-relaxed whitespace-pre-wrap">{selectedMessage.reply}</p>
                                <span className="text-[8px] text-slate-400 block">Sent on {formatDate(selectedMessage.replied_at)}</span>
                            </div>
                        ) : (
                            <form onSubmit={handleSendReply} className="space-y-2 border-t border-slate-100 pt-3">
                                <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Reply to Query</label>
                                <textarea
                                    rows={3}
                                    value={replyText}
                                    onChange={e => setReplyText(e.target.value.charAt(0).toUpperCase() + e.target.value.slice(1))}
                                    placeholder="Type your response here..."
                                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:outline-none text-xs font-semibold text-slate-800 bg-slate-50/50 resize-none leading-relaxed"
                                    required
                                />
                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={isReplying || !replyText.trim()}
                                        className="inline-flex h-8 px-4 items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                                    >
                                        {isReplying ? 'Sending...' : 'Send Reply'}
                                    </button>
                                </div>
                            </form>
                        )}

                        <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-2">
                            <span className="text-[10px] text-slate-400">
                                Received on {formatDate(selectedMessage.created_at)}
                            </span>
                            <button
                                onClick={() => handleDeleteClick(selectedMessage)}
                                className="inline-flex h-8 px-4 items-center gap-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition-all cursor-pointer"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete Query
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* ─── CONFIRM DELETE MODAL ─── */}
            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                isProcessing={isDeleting}
                title="Delete Support Message"
                message={`Are you sure you want to permanently delete the message from "${messageToDelete?.name}"? This action cannot be undone.`}
            />
        </div>
    );
};

MessagesIndex.layout = AdminLayout;

export default MessagesIndex;
