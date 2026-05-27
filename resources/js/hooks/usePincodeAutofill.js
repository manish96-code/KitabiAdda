import { useEffect } from 'react';
import { fetchPincodeDetails } from '@/utils/helpers';

/**
 * Custom hook to handle automatic city/state lookup from India Post pincode.
 */
export default function usePincodeAutofill({
    pincode,
    initialPincode,
    city,
    state,
    setData,
    setError,
    clearErrors
}) {
    useEffect(() => {
        const pincodeVal = (pincode || '').trim();
        const isModified = pincodeVal !== (initialPincode || '').trim();

        if (!isModified && city && state) {
            return;
        }

        if (pincodeVal.length === 6) {
            fetchPincodeDetails(pincodeVal).then(result => {
                if (result.status === 'success') {
                    if (clearErrors) clearErrors('pincode');
                    setData(prevData => ({
                        ...prevData,
                        city: result.city,
                        state: result.state
                    }));
                } else {
                    if (setError) setError('pincode', result.error || 'Invalid pincode');
                    setData(prevData => ({ ...prevData, city: '', state: '' }));
                }
            });
        } else if (isModified) {
            setData(prevData => ({ ...prevData, city: '', state: '' }));
        }
    }, [pincode]);
}
