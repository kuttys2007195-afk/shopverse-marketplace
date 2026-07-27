import api from './axios';

export const fetchAdminDashboardApi = async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
};

export const fetchAdminUsersApi = async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
};

export const updateAdminUserApi = async (id, userData) => {
    const response = await api.put(`/admin/users/${id}`, userData);
    return response.data;
};

export const deleteAdminUserApi = async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
};

export const fetchAdminProductsApi = async (params = {}) => {
    const response = await api.get('/admin/products', { params });
    return response.data;
};

export const updateAdminProductApi = async (id, productData) => {
    const response = await api.put(`/admin/products/${id}`, productData);
    return response.data;
};

export const deleteAdminProductApi = async (id) => {
    const response = await api.delete(`/admin/products/${id}`);
    return response.data;
};

export const fetchAdminCategoriesApi = async () => {
    const response = await api.get('/admin/categories');
    return response.data;
};

export const fetchAdminReviewsApi = async () => {
    const response = await api.get('/admin/reviews');
    return response.data;
};

export const deleteAdminReviewApi = async (id) => {
    const response = await api.delete(`/admin/reviews/${id}`);
    return response.data;
};
