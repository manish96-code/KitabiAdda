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
                relative w-full sm:w-[420px] bg-white rounded-t-3xl sm:rounded-3xl 
                p-6 sm:p-8 shadow-2xl border border-slate-200/50
                transform transition-all duration-300
                ${shakeError ? 'animate-[shake_0.5s_ease-in-out]' : ''}
            `}>
                {/* Close button */}
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors cursor-pointer"
                >
                    <X className="h-4 w-4" />
                </button>

                {/* Header */}
                <div className="text-center mb-6">
                    <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-lg shadow-orange-200 mb-3">
                        <ShieldCheck className="h-7 w-7" />
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900">Verify Delivery OTP</h3>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                        Enter the 6-digit OTP shared by the customer to confirm delivery.
                    </p>
                </div>

                {/* OTP Input */}
                <form onSubmit={handleSubmit}>
                    <div className="flex justify-center gap-2.5 mb-5" onPaste={handlePaste}>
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
                                    h-12 w-12 text-center text-lg font-black rounded-xl border-2 
                                    transition-all duration-200 outline-none
                                    ${digit 
                                        ? 'border-orange-400 bg-orange-50/50 text-slate-900 shadow-sm' 
                                        : 'border-slate-200 bg-slate-50 text-slate-400'
                                    }
                                    focus:border-orange-500 focus:ring-2 focus:ring-orange-100
                                    ${error ? 'border-red-300 bg-red-50/30' : ''}
                                `}
                            />
                        ))}
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="text-center mb-4">
                            <p className="text-xs font-bold text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-xl">
                                {error}
                            </p>
                        </div>
                    )}

                    {/* Submit button */}
                    <button
                        type="submit"
                        disabled={!isComplete || isLoading}
                        className={`
                            w-full h-12 rounded-xl text-sm font-extrabold transition-all duration-200 cursor-pointer
                            flex items-center justify-center gap-2
                            ${isComplete && !isLoading
                                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-200 hover:shadow-xl hover:shadow-orange-200/50 hover:-translate-y-0.5'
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
                    <div className="h-1 w-10 rounded-full bg-slate-200" />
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
