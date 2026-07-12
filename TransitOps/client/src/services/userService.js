import api from './api';

export const getUsers = async (params = {}) => {
  const { data } = await api.get('/users', { params });
  return { items: data.data, meta: data.meta };
};

export const createUser = async (payload) => {
  const { data } = await api.post('/users', payload);
  return data.data;
};

export const updateUser = async (id, payload) => {
  const { data } = await api.patch(`/users/${id}`, payload);
  return data.data;
};

export const unlockUser = async (id) => {
  const { data } = await api.patch(`/users/${id}/unlock`);
  return data.data;
};

export const resetUserPassword = async (id, password) => {
  const { data } = await api.patch(`/users/${id}/reset-password`, { password });
  return data.data;
};

export const getSecurityConfig = async () => {
  const { data } = await api.get('/users/security-config');
  return data.data;
};

export const updateSecurityConfig = async (payload) => {
  const { data } = await api.patch('/users/security-config', payload);
  return data.data;
};

export const globalSearch = async (q) => {
  const { data } = await api.get('/users/search', { params: { q } });
  return data.data;
};

export const getNotifications = async () => {
  const { data } = await api.get('/notifications');
  return data.data;
};

export const markNotificationRead = async (id) => {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data.data;
};
