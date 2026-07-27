import api from './axios';

export const sendMessageApi = async (messageData) => {
    const response = await api.post('/messages', messageData);
    return response.data;
};

export const fetchMessagesApi = async (conversationId) => {
    const response = await api.get(`/messages/${conversationId}`);
    return response.data;
};

export const fetchConversationsApi = async () => {
    const response = await api.get('/conversations');
    return response.data;
};

export const markReadApi = async (conversationId) => {
    const response = await api.put(`/messages/read/${conversationId}`);
    return response.data;
};

export const editMessageApi = async (id, messageData) => {
    const response = await api.put(`/messages/${id}`, messageData);
    return response.data;
};

export const deleteMessageApi = async (id) => {
    const response = await api.delete(`/messages/${id}`);
    return response.data;
};

export const deleteConversationApi = async (id) => {
    const response = await api.delete(`/conversations/${id}`);
    return response.data;
};
