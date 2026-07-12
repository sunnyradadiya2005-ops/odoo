import api from './api';

export const getMaintenanceList = async (params = {}) => {
  const { data } = await api.get('/maintenance', { params });
  return { items: data.data, meta: data.meta };
};

export const getMaintenance = async (id) => {
  const { data } = await api.get(`/maintenance/${id}`);
  return data.data;
};

export const createMaintenance = async (payload) => {
  const { data } = await api.post('/maintenance', payload);
  return data.data;
};

export const updateMaintenance = async (id, payload) => {
  const { data } = await api.put(`/maintenance/${id}`, payload);
  return data.data;
};

export const closeMaintenance = async (id) => {
  const { data } = await api.post(`/maintenance/${id}/close`);
  return data.data;
};

export const deleteMaintenance = async (id) => {
  const { data } = await api.delete(`/maintenance/${id}`);
  return data;
};
