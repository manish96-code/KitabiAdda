import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import PageHeader from '@/components/PageHeader';
import { formatCurrency, getImageUrl } from '@/utils/helpers';
import { 
    RefreshCw, 
    Check, 
    Clock, 
    AlertCircle, 
    User,
    CheckCircle2,
    Shield,
    Trash2,
    Truck,
    CreditCard,
    Info,
    ChevronRight,
    Camera
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Index({ returns = { data: [] }, riders = [] }) {
    const [processingId, setProcessingId] = useState(null);
    const [activeTab, setActiveTab] = useState('pending'); // 'pending', 'collected', 'completed'
    
    // Rider assignment modal state
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedReturn, setSelectedReturn] = useState(null);
    const [assignRiderId, setAssignRiderId] = useState('');
    const [assignRemarks, setAssignRemarks] = useState('');

    // Detail modal state
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [detailReturn, setDetailReturn] = useState(null);

    const handleAssignRider = (e) => {
        e.preventDefault();
        if (!assignRiderId) {
            toast.error('Please select a rider.');
            return;
        }

        setProcessingId(selectedReturn.id);
        router.post(route('admin.returns.assignRider', selectedReturn.id), {
            rider_id: assignRiderId,
            remarks: assignRemarks
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setShowAssignModal(false);
                setAssignRemarks('');
                setAssignRiderId('');
                toast.success('Rider assigned successfully.');
            },
            onFinish: () => setProcessingId(null)
        });
    };

    const handleProcessRefund = (returnId) => {
        if (!confirm('Are you sure you want to process the refund for this return request?')) return;
        
        setProcessingId(returnId);
        router.post(route('admin.returns.refund', returnId), {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Refund processed and balance updated.');
                if (showDetailModal) setShowDetailModal(false);
            },
            onFinish: () => setProcessingId(null)
        });
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status) => {
        const colors = {
            'requested': 'bg-blue-50 text-blue-700 border-blue-150',
            'approved': 'bg-indigo-50 text-indigo-700 border-indigo-150',
            'rider_assigned': 'bg-purple-50 text-purple-700 border-purple-150',
            'pickup_scheduled': 'bg-cyan-50 text-cyan-700 border-cyan-150',
            'picked_up': 'bg-amber-50 text-amber-700 border-amber-150',
            'delivered_to_seller': 'bg-teal-50 text-teal-700 border-teal-150',
            'refund_pending': 'bg-pink-50 text-pink-700 border-pink-150',
            'refund_completed': 'bg-emerald-50 text-emerald-700 border-emerald-150',
            'rejected': 'bg-rose-50 text-rose-700 border-rose-150',
            'closed': 'bg-slate-50 text-slate-500 border-slate-150',
        };
        return colors[status] || 'bg-slate-50 text-slate-700 border-slate-150';
    };

    // Filter local lists
    const pendingList = returns.data.filter(r => ['requested', 'approved', 'rider_assigned', 'pickup_scheduled'].includes(r.status));
    const collectedList = returns.data.filter(r => ['picked_up', 'delivered_to_seller', 'refund_pending'].includes(r.status));
    const completedList = returns.data.filter(r => ['refund_completed', 'rejected', 'closed'].includes(r.status));

    const currentList = activeTab === 'pending' ? pendingList : (activeTab === 'collected' ? collectedList : completedList);

    return (
        <div className="space-y-6 text-slate-700 animate-fade-in">
            <Head title="Admin Product Returns Management" />

            <PageHeader
                title={
                    <span className="flex items-center gap-2">
                        <RefreshCw className="h-6 w-6 text-indigo-600" />
                        Customer Product Returns Panel
                    </span>
                }
                subtitle="Review, approve, assign riders, and process refund payouts for customer return requests."
                border={true}
            />

            {/* Stats Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-150 p-5 rounded-lg">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Awaiting Rider Assignment</p>
                    <h3 className="text-2xl font-black text-slate-900 mt-1">{pendingList.length}</h3>
                </div>
                <div className="bg-white border border-slate-150 p-5 rounded-lg">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Awaiting Refund Disbursement</p>
                    <h3 className="text-2xl font-black text-amber-600 mt-1">
                        {collectedList.filter(r => r.status === 'delivered_to_seller').length} returns
                    </h3>
                </div>
                <div className="bg-white border border-slate-150 p-5 rounded-lg">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider font-sans">Refunds Completed</p>
                    <h3 className="text-2xl font-black text-emerald-600 mt-1">
                        {completedList.filter(r => r.status === 'refund_completed').length} requests
                    </h3>
                </div>
            </div>

            {/* Main Tabs */}
            <div className="bg-white border border-slate-150 rounded-lg p-5 space-y-4 shadow-3xs">
                <div className="flex gap-4 border-b border-slate-100 pb-2">
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`pb-2 text-xs font-bold uppercase tracking-wider border-b-2 transition cursor-pointer ${activeTab === 'pending' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                    >
                        Pickup Pending ({pendingList.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('collected')}
                        className={`pb-2 text-xs font-bold uppercase tracking-wider border-b-2 transition cursor-pointer ${activeTab === 'collected' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                    >
                        Collected & Verifying ({collectedList.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('completed')}
                        className={`pb-2 text-xs font-bold uppercase tracking-wider border-b-2 transition cursor-pointer ${activeTab === 'completed' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                    >
                        Completed / Settled ({completedList.length})
                    </button>
                </div>

                {currentList.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-150 text-[9px] capitalize tracking-wider text-slate-400 font-black">
                                    <th className="p-3">Order info</th>
                                    <th className="p-3">Customer</th>
                                    <th className="p-3">Books & Reason</th>
                                    <th className="p-3">Refund Amount</th>
                                    <th className="p-3">Refund Method</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-semibold text-slate-600">
                                {currentList.map((ret) => {
                                    const totalRefundAmt = ret.items?.reduce((sum, i) => sum + parseFloat(i.refund_amount), 0) || 0;
                                    return (
                                        <tr key={ret.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="p-3 font-mono">
                                                <Link href={route('admin.orders.show', ret.order_id)} className="text-indigo-600 hover:underline">
                                                    #{ret.order?.order_number}
                                                </Link>
                                                <p className="text-[9px] text-slate-400 font-medium font-sans mt-0.5">{formatDate(ret.created_at)}</p>
                                            </td>
                                            <td className="p-3">
                                                <p className="text-slate-800 font-bold">{ret.user?.name}</p>
                                                <p className="text-[10px] text-slate-400 font-medium">{ret.user?.mobile}</p>
                                            </td>
                                            <td className="p-3 max-w-[200px]">
                                                {ret.items?.map((item) => (
                                                    <div key={item.id} className="mb-1 last:mb-0">
                                                        <p className="truncate text-slate-800 text-xs font-bold">{item.order_item?.title} (Qty: {item.quantity})</p>
                                                        <p className="text-[10px] text-amber-600 font-semibold mt-0.5">Reason: {item.reason}</p>
                                                    </div>
                                                ))}
                                            </td>
                                            <td className="p-3 text-slate-900 font-bold text-sm">
                                                {formatCurrency(totalRefundAmt)}
                                            </td>
                                            <td className="p-3 text-[10px] uppercase font-bold text-slate-500">
                                                {ret.refund_method.replace('_', ' ')}
                                            </td>
                                            <td className="p-3">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[9px] font-black uppercase ${getStatusColor(ret.status)}`}>
                                                    {ret.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="p-3 text-right">
                                                <div className="flex gap-2 justify-end">
                                                    <button
                                                        onClick={() => {
                                                            setDetailReturn(ret);
                                                            setShowDetailModal(true);
                                                        }}
                                                        className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer text-[10px] font-bold"
                                                    >
                                                        Details
                                                    </button>
                                                    {ret.status === 'requested' && (
                                                        <button
                                                            onClick={() => {
                                                                setSelectedReturn(ret);
                                                                setShowAssignModal(true);
                                                            }}
                                                            className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white transition cursor-pointer text-[10px] font-bold shadow-3xs"
                                                        >
                                                            Assign Rider
                                                        </button>
                                                    )}
                                                    {ret.status === 'delivered_to_seller' && (
                                                        <button
                                                            onClick={() => handleProcessRefund(ret.id)}
                                                            disabled={processingId === ret.id}
                                                            className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer text-[10px] font-bold shadow-3xs disabled:opacity-75"
                                                        >
                                                            Process Refund
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="py-12 text-center text-slate-400 font-bold">
                        <AlertCircle className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                        No return requests in this category.
                    </div>
                )}
            </div>

            {/* ===== ASSIGN RIDER MODAL ===== */}
            {showAssignModal && selectedReturn && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setShowAssignModal(false)} />
                    <form onSubmit={handleAssignRider} className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4">
                        <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2.5">Assign Rider for Pickup</h3>
                        
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Select Available Rider *</label>
                            <select
                                value={assignRiderId}
                                onChange={e => setAssignRiderId(e.target.value)}
                                className="w-full rounded border border-slate-200 bg-white p-2.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
                            >
                                <option value="">Select Rider...</option>
                                {riders.map(r => (
                                    <option key={r.id} value={r.id}>
                                        {r.user?.name} ({r.vehicle_type || 'No Vehicle'} · {r.vehicle_number || 'N/A'})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Remarks / Instructions</label>
                            <textarea
                                value={assignRemarks}
                                onChange={e => setAssignRemarks(e.target.value)}
                                placeholder="Instructions for the rider on condition verification or pickup..."
                                rows="3"
                                className="w-full rounded border border-slate-200 bg-white p-2 text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
                            />
                        </div>

                        <div className="flex gap-2 pt-2 justify-end">
                            <button
                                type="button"
                                onClick={() => setShowAssignModal(false)}
                                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-55 border border-slate-200 rounded-lg transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={processingId === selectedReturn.id}
                                className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition shadow-xs disabled:opacity-75 cursor-pointer"
                            >
                                Assign Task
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ===== RETURN DETAILS MODAL ===== */}
            {showDetailModal && detailReturn && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setShowDetailModal(false)} />
                    <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
                        <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="text-sm font-extrabold text-slate-900 font-serif">Return Request Details</h3>
                                <p className="text-[9px] text-slate-400 font-mono mt-0.5">Order ID: #{detailReturn.order?.order_number}</p>
                            </div>
                            <button onClick={() => setShowDetailModal(false)} className="text-slate-400 hover:text-slate-600 text-xs font-bold">Close</button>
                        </div>

                        {/* Customer & Address Details */}
                        <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                            <div>
                                <p className="text-[8px] font-black uppercase text-slate-400 tracking-wider">Customer Details</p>
                                <p className="text-slate-800 font-bold mt-1">{detailReturn.user?.name}</p>
                                <p className="text-slate-500 text-[10px]">{detailReturn.user?.email}</p>
                                <p className="text-slate-500 text-[10px] font-mono">{detailReturn.user?.mobile}</p>
                            </div>
                            <div>
                                <p className="text-[8px] font-black uppercase text-slate-400 tracking-wider">Refund Method Details</p>
                                <p className="text-slate-800 font-extrabold uppercase mt-1">{detailReturn.refund_method.replace('_', ' ')}</p>
                                {detailReturn.refund_method === 'bank_transfer' && detailReturn.bank_details && (
                                    <div className="text-[10px] text-slate-500 font-medium space-y-0.5 mt-1 font-mono">
                                        <p>Name: {detailReturn.bank_details.account_name}</p>
                                        <p>Acc: {detailReturn.bank_details.account_number}</p>
                                        <p>Bank: {detailReturn.bank_details.bank_name}</p>
                                        <p>IFSC: {detailReturn.bank_details.ifsc_code}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Returned Items */}
                        <div className="space-y-3">
                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Returned Products</p>
                            {detailReturn.items?.map((item) => (
                                <div key={item.id} className="flex gap-3 bg-slate-50 border border-slate-100 p-3 rounded-xl items-start">
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <p className="text-xs font-bold text-slate-800 truncate">{item.order_item?.title}</p>
                                        <p className="text-[10px] text-slate-400 font-semibold">Quantity Returned: {item.quantity} · Price: {formatCurrency(item.order_item?.selling_price)}</p>
                                        <p className="text-[10px] text-amber-600 font-extrabold">Reason: {item.reason}</p>
                                        {item.description && (
                                            <p className="text-[10px] text-slate-500 bg-white border border-slate-100 p-2 rounded-lg italic">
                                                "{item.description}"
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Customer Uploaded Images */}
                        {detailReturn.images?.length > 0 && (
                            <div className="space-y-2">
                                <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Uploaded Images</p>
                                <div className="flex flex-wrap gap-2">
                                    {detailReturn.images.map((img) => (
                                        <a key={img.id} href={`/storage/${img.image_path}`} target="_blank" rel="noopener noreferrer" className="relative group block">
                                            <div className="h-16 w-16 border border-slate-200 rounded-lg overflow-hidden flex items-center justify-center p-1 bg-slate-50 shadow-3xs hover:scale-105 transition">
                                                <img src={`/storage/${img.image_path}`} alt="Return Verification" className="max-h-full max-w-full object-contain" />
                                            </div>
                                            <span className="absolute bottom-0 right-0 bg-indigo-600 text-white text-[7px] font-black px-1 rounded-tl">
                                                {img.uploaded_by}
                                            </span>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Rider details */}
                        {detailReturn.pickup && (
                            <div className="space-y-2 border-t border-slate-100 pt-3">
                                <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Rider Assignment Details</p>
                                <div className="text-xs font-semibold text-slate-600 space-y-1 bg-slate-50 border border-slate-100 p-3.5 rounded-xl">
                                    <p className="font-bold text-slate-800 capitalize">Rider: {detailReturn.pickup?.rider?.user?.name || 'Assigned Partner'}</p>
                                    <p className="text-[10px] text-slate-500">Verification Status: <span className="uppercase text-amber-600 font-extrabold">{detailReturn.pickup?.verification_status || 'Pending'}</span></p>
                                    {detailReturn.pickup?.verification_notes && (
                                        <p className="text-[10px] text-slate-500 italic mt-1 leading-normal">
                                            Rider Notes: "{detailReturn.pickup?.verification_notes}"
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Actions in details */}
                        {detailReturn.status === 'delivered_to_seller' && (
                            <div className="border-t border-slate-100 pt-3 flex justify-end">
                                <button
                                    onClick={() => handleProcessRefund(detailReturn.id)}
                                    disabled={processingId === detailReturn.id}
                                    className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-xs disabled:opacity-75"
                                >
                                    Approve & Disburse Refund Payout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

Index.layout = (page) => <AdminLayout children={page} />;
