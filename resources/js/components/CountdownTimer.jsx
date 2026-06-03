import React, { useState, useEffect, useRef } from 'react';

export default function CountdownTimer({ assignedAt, durationMinutes = 5, onExpire }) {
    const [remaining, setRemaining] = useState(null);
    const onExpireRef = useRef(onExpire);

    useEffect(() => {
        onExpireRef.current = onExpire;
    }, [onExpire]);

    useEffect(() => {
        if (!assignedAt) return;

        const durationMs = durationMinutes * 60 * 1000;
        const assignedTime = new Date(assignedAt).getTime();
        const initialLeft = durationMs - (Date.now() - assignedTime);

        if (initialLeft <= 0) {
            setRemaining(0);
            return;
        }

        const tick = () => {
            const elapsed = Date.now() - assignedTime;
            const left = Math.max(0, durationMs - elapsed);
            setRemaining(left);

            if (left <= 0) {
                clearInterval(interval);
                if (onExpireRef.current) {
                    onExpireRef.current();
                }
            }
        };

        setRemaining(initialLeft);
        const interval = setInterval(tick, 1000);
        return () => clearInterval(interval);
    }, [assignedAt, durationMinutes]);

    if (remaining === null) return null;

    const totalSeconds = durationMinutes * 60;
    const remainingSeconds = Math.ceil(remaining / 1000);
    const progress = remaining / (durationMinutes * 60 * 1000);
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    // Dynamic color based on remaining time
    const getColor = () => {
        if (progress > 0.5) return { stroke: '#10b981', text: 'text-emerald-600', bg: 'bg-emerald-50', glow: 'shadow-emerald-200' };
        if (progress > 0.2) return { stroke: '#f59e0b', text: 'text-amber-600', bg: 'bg-amber-50', glow: 'shadow-amber-200' };
        return { stroke: '#ef4444', text: 'text-red-600', bg: 'bg-red-50', glow: 'shadow-red-200' };
    };

    const color = getColor();
    const isUrgent = remaining < 60000; // Last 60 seconds

    // SVG circle props
    const size = 56;
    const strokeWidth = 3.5;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - progress);

    return (
        <div className={`flex flex-col items-center gap-1 ${isUrgent ? 'animate-pulse' : ''}`}>
            <div className={`relative rounded-full ${color.bg} p-1 shadow-sm ${color.glow}`}>
                <svg width={size} height={size} className="-rotate-90">
                    {/* Background track */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth={strokeWidth}
                    />
                    {/* Progress arc */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={color.stroke}
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="round"
                        style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease' }}
                    />
                </svg>
                {/* Center text */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className={`text-[11px] font-black ${color.text} tabular-nums`}>
                        {remaining <= 0 ? '0:00' : `${minutes}:${seconds.toString().padStart(2, '0')}`}
                    </span>
                </div>
            </div>
            <span className={`text-[8px] font-bold uppercase tracking-widest ${remaining <= 0 ? 'text-red-500' : 'text-slate-400'}`}>
                {remaining <= 0 ? 'Expired' : 'Auto-reject'}
            </span>
        </div>
    );
}
