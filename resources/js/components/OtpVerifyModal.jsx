import React, { useState, useRef, useEffect } from 'react';
import { ShieldCheck, X, Loader2 } from 'lucide-react';


export default function OtpVerifyModal({ isOpen, onClose, onVerify, isLoading = false, error = '' }) {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [shakeError, setShakeError] = useState(false);
    const inputRefs = useRef([]);

    useEffect(() => {
        if (isOpen) {
            setOtp(['', '', '', '', '', '']);
            setTimeout(() => inputRefs.current[0]?.focus(), 100);
        }
    }, [isOpen]);

    useEffect(() => {
        if (error) {
            setShakeError(true);
            setTimeout(() => setShakeError(false), 600);
        }
    }, [error]);

    const handleChange = (index, value) => {
        if (value && !/^\d$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        if (pastedData.length === 6) {
            const newOtp = pastedData.split('');
            setOtp(newOtp);
            inputRefs.current[5]?.focus();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const otpString = otp.join('');
        if (otpString.length === 6) {
            onVerify(otpString);
        }
    };

    const isComplete = otp.every(d => d !== '');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className={`
                relative w-full sm:w-[400px] bg-white rounded-2xl 
                p-6 sm:p-7 shadow-xl border border-slate-100
                transform transition-all duration-300
                ${shakeError ? 'animate-[shake_0.5s_ease-in-out]' : ''}
            `}>
                {/* Close button */}
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 h-7 w-7 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
                >
                    <X className="h-3.5 w-3.5" />
                </button>

                {/* Header */}
                <div className="text-center mb-6">
                    <div className="mx-auto h-12 w-12 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mb-3">
                        <ShieldCheck className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">Verify Delivery OTP</h3>
                    <p className="text-xs text-slate-400 font-medium mt-1">
                        Enter the 6-digit OTP shared by the customer to confirm delivery.
                    </p>
                </div>

                {/* OTP Input */}
                <form onSubmit={handleSubmit}>
                    <div className="flex justify-center gap-2 mb-5" onPaste={handlePaste}>
                        {otp.map((digit, index) => (
                            <input
                                key={index}
                                ref={el => inputRefs.current[index] = el}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleChange(index, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                className={`
                                    h-11 w-11 text-center text-base font-bold rounded-lg border 
                                    transition-all duration-150 outline-none
                                    ${digit 
                                        ? 'border-orange-500 bg-orange-50/20 text-slate-900' 
                                        : 'border-slate-200 bg-slate-50/50 text-slate-400'
                                    }
                                    focus:border-orange-500 focus:ring-2 focus:ring-orange-50
                                    ${error ? 'border-red-400 bg-red-50/20' : ''}
                                `}
                            />
                        ))}
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="text-center mb-4">
                            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-100/50 px-3 py-2 rounded-lg">
                                {error}
                            </p>
                        </div>
                    )}

                    {/* Submit button */}
                    <button
                        type="submit"
                        disabled={!isComplete || isLoading}
                        className={`
                            w-full h-11 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer
                            flex items-center justify-center gap-2
                            ${isComplete && !isLoading
                                ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            }
                        `}
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Verifying...</span>
                            </>
                        ) : (
                            <>
                                <ShieldCheck className="h-4 w-4" />
                                <span>Confirm Delivery</span>
                            </>
                        )}
                    </button>
                </form>

                {/* Drag indicator for mobile */}
                <div className="sm:hidden flex justify-center mt-4">
                    <div className="h-1 w-8 rounded-full bg-slate-200" />
                </div>
            </div>

            {/* Shake animation keyframe */}
            <style>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
                    20%, 40%, 60%, 80% { transform: translateX(4px); }
                }
            `}</style>
        </div>
    );
}
