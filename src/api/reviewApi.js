import api from './axios';

export const createReviewApi = async (reviewData) => {
    const response = await api.post('/reviews', reviewData);
    return response.data;
};

export const fetchReviewsApi = async (params = {}) => {
    const response = await api.get('/reviews', { params });
    return response.data;
};

export const fetchProductReviewsApi = async (productId) => {
    const response = await api.get(`/reviews/product/${productId}`);
    return response.data;
};

export const fetchSellerReviewsApi = async (sellerId) => {
    const response = await api.get(`/reviews/seller/${sellerId}`);
    return response.data;
};

export const updateReviewApi = async (id, reviewData) => {
    const response = await api.put(`/reviews/${id}`, reviewData);
    return response.data;
};

export const deleteReviewApi = async (id) => {
    const response = await api.delete(`/reviews/${id}`);
    return response.data;
};
