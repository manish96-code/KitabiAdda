/**
 * Global Helper Utilities for KitabiAdda Frontend
 */

/**
 * Format numeric values into Indian Rupees (INR) format.
 * @param {number} value
 * @returns {string}
 */
export const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(value);
};

/**
 * Resolve cover image paths to valid relative or absolute URLs.
 * @param {string|object} img
 * @returns {string|null}
 */
export const getImageUrl = (img) => {
    if (!img) return null;
    const path = typeof img === 'string' ? img : img.image_path;
    if (!path) return null;
    if (path.startsWith('http')) return path;
    if (path.startsWith('/storage/')) return path;
    if (path.startsWith('storage/')) return `/${path}`;
    return `/storage/${path}`;
};

/**
 * Fetch city and state from a 6-digit India Post pincode.
 * @param {string} pincode
 * @returns {Promise<{status: 'success'|'error', city: string, state: string, error?: string}>}
 */
export const fetchPincodeDetails = async (pincode) => {
    const trimmed = (pincode || '').trim();
    if (trimmed.length !== 6 || isNaN(trimmed)) {
        return { status: 'error', city: '', state: '', error: 'Invalid pincode format' };
    }
    try {
        const response = await fetch(`https://api.postalpincode.in/pincode/${trimmed}`);
        if (!response.ok) {
            return { status: 'error', city: '', state: '', error: 'API request failed' };
        }
        const result = await response.json();
        const resObj = result[0];
        if (resObj.Status === "Success" && resObj.PostOffice && resObj.PostOffice.length > 0) {
            const firstOffice = resObj.PostOffice[0];
            return {
                status: 'success',
                city: firstOffice.District,
                state: firstOffice.State
            };
        }
        return { status: 'error', city: '', state: '', error: 'Invalid pincode' };
    } catch (err) {
        console.error("Pincode API Error: ", err);
        return { status: 'error', city: '', state: '', error: 'Failed to connect to postal API' };
    }
};

/**
 * Fetch bank name from an 11-character IFSC code using Razorpay IFSC API.
 * @param {string} ifsc
 * @returns {Promise<{status: 'success'|'error', bank: string, error?: string}>}
 */
export const fetchBankNameFromIfsc = async (ifsc) => {
    const trimmed = (ifsc || '').trim().toUpperCase();
    if (trimmed.length !== 11) {
        return { status: 'error', bank: '', error: 'IFSC must be exactly 11 characters' };
    }
    try {
        const response = await fetch(`https://ifsc.razorpay.com/${trimmed}`);
        if (response.ok) {
            const result = await response.json();
            return { status: 'success', bank: result.BANK };
        }
        return { status: 'error', bank: '', error: 'Invalid IFSC code' };
    } catch (err) {
        console.error("IFSC API Error: ", err);
        return { status: 'error', bank: '', error: 'Failed to connect to IFSC API' };
    }
};

