import api from './api';

export const login = async (credentials) => {
  const { data } = await api.post('/auth/login', credentials);
  return data.data;
};

export const register = async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  return data.data;
};

export const refresh = async (refreshToken) => {
  const { data } = await api.post('/auth/refresh', { refreshToken });
  return data.data;
};

export const logout = async (refreshToken) => {
  const { data } = await api.post('/auth/logout', { refreshToken });
  return data;
};

export const getMe = async () => {
  const { data } = await api.get('/auth/me');
  return data.data;
};

export const changePassword = async (payload) => {
  const { data } = await api.patch('/auth/change-password', payload);
  return data;
};
