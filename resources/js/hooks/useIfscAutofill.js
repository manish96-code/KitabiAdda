import { useEffect } from 'react';
import { fetchBankNameFromIfsc } from '@/utils/helpers';

/**
 * Custom hook to handle automatic bank name lookup from Razorpay IFSC API.
 */
export default function useIfscAutofill({
    ifsc,
    initialIfsc,
    bankName,
    setData
}) {
    useEffect(() => {
        const fetchBankDetails = async () => {
            const trimmedIfsc = (ifsc || '').trim().toUpperCase();
            const isModified = trimmedIfsc !== (initialIfsc || '').trim().toUpperCase();

            if (!isModified && bankName) {
                return;
            }

            if (trimmedIfsc.length === 11) {
                const result = await fetchBankNameFromIfsc(trimmedIfsc);
                if (result.status === 'success') {
                    setData('bank_name', result.bank);
                } else {
                    setData('bank_name', '');
                }
            } else if (isModified) {
                setData('bank_name', '');
            }
        };

        const timerId = setTimeout(() => {
            fetchBankDetails();
        }, 500);

        return () => clearTimeout(timerId);
    }, [ifsc]);
}
