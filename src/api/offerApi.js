import api from './axios';

export const submitOfferApi = async (offerData) => {
    const response = await api.post('/offers', offerData);
    return response.data;
};

export const getOffersApi = async (params = {}) => {
    const response = await api.get('/offers', { params });
    return response.data;
};

export const getOfferByIdApi = async (id) => {
    const response = await api.get(`/offers/${id}`);
    return response.data;
};

export const acceptOfferApi = async (id) => {
    const response = await api.put(`/offers/${id}/accept`);
    return response.data;
};

export const rejectOfferApi = async (id) => {
    const response = await api.put(`/offers/${id}/reject`);
    return response.data;
};

export const counterOfferApi = async (id, counterData) => {
    const response = await api.put(`/offers/${id}/counter`, counterData);
    return response.data;
};

export const cancelOfferApi = async (id) => {
    const response = await api.put(`/offers/${id}/cancel`);
    return response.data;
};
