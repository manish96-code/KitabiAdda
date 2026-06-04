import React from 'react';
import { CheckCircle2, Package, Truck, MapPin, Bike, ShieldCheck, Clock } from 'lucide-react';

export default function DeliveryTimeline({ order, compact = false }) {
    const riderStatus = order.rider_status;

    // Read event timestamps from the rider_assignments event log
    const getAssignmentTime = (action) => {
        if (!order.assignments) return null;
        const match = [...order.assignments]
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
            .find(a => a.action === action);
        return match?.created_at ?? null;
    };

    const steps = [
        {
            key: 'assigned',
            label: 'Rider Assigned',
            icon: Bike,
            done: !!order.rider_id,
            timestamp: getAssignmentTime('assigned'),
            description: 'Admin assigned a delivery rider',
        },
        {
            key: 'accepted',
            label: 'Rider Accepted',
            icon: CheckCircle2,
            done: ['accepted', 'picking_up', 'on_the_way', 'delivered'].includes(riderStatus),
            timestamp: getAssignmentTime('accepted'),
            description: 'Rider accepted the delivery request',
        },
        {
            key: 'picking_up',
            label: 'Picking Up Items',
            icon: Package,
            done: ['picking_up', 'on_the_way', 'delivered'].includes(riderStatus),
            timestamp: getAssignmentTime('picking_up'),
            description: 'Rider is collecting items from sellers',
        },
        {
            key: 'on_the_way',
            label: 'On The Way',
            icon: Truck,
            done: ['on_the_way', 'delivered'].includes(riderStatus),
            timestamp: getAssignmentTime('on_the_way'),
            description: 'Rider is on the way to your location',
        },
        {
            key: 'delivered',
            label: 'Delivered',
            icon: ShieldCheck,
            done: riderStatus === 'delivered',
            timestamp: order.delivered_at, // stays on orders table
            description: 'Order delivered with OTP verification',
        },
    ];

    // Find current active step
    const currentStepIdx = steps.findIndex(s => !s.done);
    const activeIdx = currentStepIdx === -1 ? steps.length - 1 : currentStepIdx - 1;

    const formatTime = (timestamp) => {
        if (!timestamp) return null;
        return new Date(timestamp).toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="relative">
            {steps.map((step, idx) => {
                const Icon = step.icon;
                const isCurrent = idx === activeIdx + 1 && !step.done && activeIdx >= 0;
                const isCompleted = step.done;
                const isLast = idx === steps.length - 1;

                return (
                    <div key={step.key} className={`flex gap-3 ${!isLast ? (compact ? 'pb-4' : 'pb-5') : ''}`}>
                        {/* Connector line + icon */}
                        <div className="flex flex-col items-center">
                            <div className={`
                                relative flex items-center justify-center shrink-0 rounded-lg transition-all duration-300
                                ${compact ? 'h-8 w-8' : 'h-9 w-9'}
                                ${isCompleted
                                    ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-md shadow-orange-200'
                                    : isCurrent
                                        ? 'bg-orange-100 text-orange-600 border-2 border-orange-300'
                                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                                }
                            `}>
                                <Icon className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
                                {/* Pulse on current step */}
                                {isCurrent && (
                                    <span className="absolute inset-0 rounded-lg border-2 border-orange-400 animate-ping opacity-30" />
                                )}
                            </div>
                            {/* Vertical connector line */}
                            {!isLast && (
                                <div className={`
                                    w-0.5 flex-1 mt-1 rounded-full transition-colors duration-500
                                    ${isCompleted ? 'bg-orange-300' : 'bg-slate-200'}
                                `} />
                            )}
                        </div>

                        {/* Content */}
                        <div className={`min-w-0 flex-1 ${compact ? 'pt-0.5' : 'pt-1'}`}>
                            <div className="flex items-center justify-between gap-2">
                                <p className={`
                                    font-extrabold truncate
                                    ${compact ? 'text-[11px]' : 'text-xs'}
                                    ${isCompleted ? 'text-slate-800' : isCurrent ? 'text-orange-700' : 'text-slate-400'}
                                `}>
                                    {step.label}
                                </p>
                                {step.timestamp ? (
                                    <span className="text-[9px] font-bold text-slate-400 shrink-0 flex items-center gap-1">
                                        <Clock className="h-2.5 w-2.5" />
                                        {formatTime(step.timestamp)}
                                    </span>
                                ) : !isCompleted && idx > 0 && steps[0].done ? (
                                    <span className="text-[9px] font-bold text-amber-500 shrink-0 uppercase tracking-wider">
                                        Pending
                                    </span>
                                ) : null}
                            </div>
                            {!compact && (
                                <p className={`text-[10px] mt-0.5 font-medium ${isCompleted ? 'text-slate-500' : 'text-slate-400'}`}>
                                    {step.description}
                                </p>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
