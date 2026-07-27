import api from './axios';

export const fetchNotificationsApi = async (params = {}) => {
    const response = await api.get('/notifications', { params });
    return response.data;
};

export const markReadApi = async (id) => {
    const response = await api.put(`/notifications/read/${id}`);
    return response.data;
};

export const markAllReadApi = async () => {
    const response = await api.put('/notifications/read-all');
    return response.data;
};

export const deleteNotificationApi = async (id) => {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
};

export const createNotificationApi = async (notificationData) => {
    const response = await api.post('/notifications', notificationData);
    return response.data;
};
