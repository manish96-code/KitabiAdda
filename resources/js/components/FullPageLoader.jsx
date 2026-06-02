import React from 'react';
import { BookOpen } from 'lucide-react';

export default function FullPageLoader() {
    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm loader-fade-in rounded-xl">

            {/* Branding */}
            <div className="flex flex-col items-center gap-4">
                
                {/* Spinner Ring */}
                <div className="relative flex items-center justify-center">
                    <div className="absolute h-16 w-16 rounded-full border-[3px] border-slate-200 border-t-primary loader-spin" />
                    
                    {/* book icon */}
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/5 loader-pulse">
                        <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                </div>

                {/* Brand Name */}
                <div className="flex flex-col items-center gap-1">
                    <span className="text-sm font-bold tracking-tight text-slate-800">
                        Kitabi<span className="text-primary">Adda</span>
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium tracking-wide">
                        Loading, please wait...
                    </span>
                </div>

                {/* Bouncing Dots */}
                <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary/60 loader-bounce-dot" style={{ animationDelay: '0ms' }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-primary/60 loader-bounce-dot" style={{ animationDelay: '150ms' }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-primary/60 loader-bounce-dot" style={{ animationDelay: '300ms' }} />
                </div>
            </div>
        </div>
    );
}
