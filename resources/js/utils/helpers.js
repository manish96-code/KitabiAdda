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
