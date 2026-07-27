import api from './axios';

export const getBuyerDashboard = async () => {
    const response = await api.get('/buyer/dashboard');
    return response.data;
};

export const getBuyerOrders = async () => {
    const response = await api.get('/orders');
    return response.data;
};

export const getBuyerOrderById = async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
};

export const addToWishlistApi = async (productId) => {
    const response = await api.post('/wishlist', { productId });
    return response.data;
};

export const getBuyerWishlist = async (params = {}) => {
    const response = await api.get('/wishlist', { params });
    return response.data;
};

export const removeFromWishlistApi = async (id) => {
    const response = await api.delete(`/wishlist/${id}`);
    return response.data;
};

export const getRecentProducts = async () => {
    const response = await api.get('/recent-products');
    return response.data;
};

export const getNotifications = async () => {
    const response = await api.get('/notifications');
    return response.data;
};
