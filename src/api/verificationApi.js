import api from './axios';

export const submitVerificationApi = async (verificationData) => {
    const response = await api.post('/verification', verificationData);
    return response.data;
};

export const fetchVerificationApi = async (params = {}) => {
    const response = await api.get('/verification', { params });
    return response.data;
};

export const fetchVerificationByIdApi = async (id) => {
    const response = await api.get(`/verification/${id}`);
    return response.data;
};

export const approveVerificationApi = async (id, remarksData = {}) => {
    const response = await api.put(`/verification/approve/${id}`, remarksData);
    return response.data;
};

export const rejectVerificationApi = async (id, remarksData = {}) => {
    const response = await api.put(`/verification/reject/${id}`, remarksData);
    return response.data;
};
