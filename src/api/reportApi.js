import api from './axios';

export const createReportApi = async (reportData) => {
    const response = await api.post('/reports', reportData);
    return response.data;
};

export const fetchReportsApi = async (params = {}) => {
    const response = await api.get('/reports', { params });
    return response.data;
};

export const fetchReportByIdApi = async (id) => {
    const response = await api.get(`/reports/${id}`);
    return response.data;
};

export const updateReportApi = async (id, reportData) => {
    const response = await api.put(`/reports/${id}`, reportData);
    return response.data;
};

export const deleteReportApi = async (id) => {
    const response = await api.delete(`/reports/${id}`);
    return response.data;
};
