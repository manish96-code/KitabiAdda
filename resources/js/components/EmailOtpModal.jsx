import React, { useState, useRef, useEffect } from 'react';
import { Mail, X, Loader2, RefreshCw } from 'lucide-react';


export default function EmailOtpModal({ isOpen, onClose, onVerify, onResend, email, isLoading = false, error = '' }) {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [shakeError, setShakeError] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(60);
    const [isResending, setIsResending] = useState(false);
    const inputRefs = useRef([]);
    const timerRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            setOtp(['', '', '', '', '', '']);
            setResendCooldown(60);
            setTimeout(() => inputRefs.current[0]?.focus(), 100);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isOpen]);

    useEffect(() => {
        if (isOpen && resendCooldown > 0) {
            timerRef.current = setInterval(() => {
                setResendCooldown(prev => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timerRef.current);
        }
    }, [isOpen, resendCooldown > 0]);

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

    const handleResend = async () => {
        if (resendCooldown > 0 || isResending) return;
        setIsResending(true);
        try {
            await onResend();
            setResendCooldown(60);
            setOtp(['', '', '', '', '', '']);
            setTimeout(() => inputRefs.current[0]?.focus(), 100);
        } finally {
            setIsResending(false);
        }
    };

    const isComplete = otp.every(d => d !== '');

    // Mask email for display
    const maskedEmail = email ? email.replace(/(.{2})(.*)(@.*)/, (_, a, b, c) => a + '*'.repeat(Math.min(b.length, 5)) + c) : '';

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className={`
                relative w-full sm:w-[420px] bg-white rounded-lg 
                p-6 sm:p-7 border border-slate-200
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
                    <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
                        <Mail className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">Verify Your Email</h3>
                    <p className="text-xs text-slate-400 font-medium mt-1">
                        We've sent a 6-digit verification code to
                    </p>
                    <p className="text-xs text-slate-700 font-bold mt-0.5">{maskedEmail}</p>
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
                                        ? 'border-primary bg-primary/5 text-slate-900' 
                                        : 'border-slate-200 bg-slate-50/50 text-slate-400'
                                    }
                                    focus:border-primary focus:ring-2 focus:ring-primary/20
                                    ${error ? 'border-red-400 bg-red-50/20' : ''}
                                `}
                            />
                        ))}
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="text-center mb-4">
                            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-100/50 px-3 py-2 rounded">
                                {error}
                            </p>
                        </div>
                    )}

                    {/* Submit button */}
                    <button
                        type="submit"
                        disabled={!isComplete || isLoading}
                        className={`
                            w-full h-11 rounded-md text-xs font-bold transition-all duration-150 cursor-pointer
                            flex items-center justify-center gap-2
                            ${isComplete && !isLoading
                                ? 'bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20'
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
                                <Mail className="h-4 w-4" />
                                <span>Verify & Create Account</span>
                            </>
                        )}
                    </button>

                    {/* Resend OTP */}
                    <div className="text-center mt-4">
                        {resendCooldown > 0 ? (
                            <p className="text-[11px] text-slate-400 font-medium">
                                Resend code in <span className="font-bold text-slate-600">{resendCooldown}s</span>
                            </p>
                        ) : (
                            <button
                                type="button"
                                onClick={handleResend}
                                disabled={isResending}
                                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary hover:text-primary/80 transition-colors cursor-pointer disabled:opacity-50"
                            >
                                <RefreshCw className={`h-3 w-3 ${isResending ? 'animate-spin' : ''}`} />
                                {isResending ? 'Sending...' : 'Resend Code'}
                            </button>
                        )}
                    </div>
                </form>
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
