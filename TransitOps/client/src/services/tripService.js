import api from './api';

export const getTrips = async (params = {}) => {
  const { data } = await api.get('/trips', { params });
  return { items: data.data, meta: data.meta };
};

export const getTrip = async (id) => {
  const { data } = await api.get(`/trips/${id}`);
  return data.data;
};

export const createTrip = async (payload) => {
  const { data } = await api.post('/trips', payload);
  return data.data;
};

export const updateTrip = async (id, payload) => {
  const { data } = await api.put(`/trips/${id}`, payload);
  return data.data;
};

export const dispatchTrip = async (id) => {
  const { data } = await api.post(`/trips/${id}/dispatch`);
  return data.data;
};

export const completeTrip = async (id, payload) => {
  const { data } = await api.post(`/trips/${id}/complete`, payload);
  return data.data;
};

export const cancelTrip = async (id) => {
  const { data } = await api.post(`/trips/${id}/cancel`);
  return data.data;
};

export const deleteTrip = async (id) => {
  const { data } = await api.delete(`/trips/${id}`);
  return data;
};
