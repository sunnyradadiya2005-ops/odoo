import api from './api';

export const getFuelLogs = async (params = {}) => {
  const { data } = await api.get('/fuel', { params });
  return { items: data.data, meta: data.meta };
};

export const createFuelLog = async (payload) => {
  const { data } = await api.post('/fuel', payload);
  return data.data;
};

export const deleteFuelLog = async (id) => {
  const { data } = await api.delete(`/fuel/${id}`);
  return data;
};
