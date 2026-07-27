import api from './axios';

export const getSellerDashboard = async () => {
    const response = await api.get('/seller/dashboard');
    return response.data;
};

export const getSellerProducts = async (params = {}) => {
    const response = await api.get('/seller/products', { params });
    return response.data;
};

export const getSellerOrders = async () => {
    const response = await api.get('/seller/orders');
    return response.data;
};

export const getSellerOffers = async () => {
    const response = await api.get('/seller/offers');
    return response.data;
};

export const updateOfferStatus = async (id, statusData) => {
    const response = await api.put(`/seller/offers/${id}`, statusData);
    return response.data;
};

export const getSellerAnalytics = async () => {
    const response = await api.get('/seller/analytics');
    return response.data;
};
