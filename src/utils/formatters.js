// Format prices strictly in Indian Rupees (₹) using en-IN locale
export const formatINR = (price) => {
    const numericPrice = typeof price === 'string' ? parseFloat(price) : (price || 0);
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(isNaN(numericPrice) ? 0 : numericPrice);
};

// Short format for relative time / date
export const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
};

// Format time string
export const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
    });
};
