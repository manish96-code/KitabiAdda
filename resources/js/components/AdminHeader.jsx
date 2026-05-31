import React from 'react';

export default function AdminHeader({
    title,
    subtitle,
    icon: Icon,
    actions,
    border = false
}) {
    return (
        <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${border ? 'border-b border-slate-100 pb-3' : ''}`}>
            <div className="flex items-start gap-2.5">
                {Icon && (
                    <div className="rounded-lg bg-indigo-50 p-1.5 text-indigo-600 mt-0.5 shrink-0">
                        <Icon className="h-4.5 w-4.5" />
                    </div>
                )}
                <div>
                    <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="text-xs text-slate-500 mt-0.5">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>
            {actions && (
                <div className="flex items-center gap-2 shrink-0">
                    {actions}
                </div>
            )}
        </div>
    );
}
