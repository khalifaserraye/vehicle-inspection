import axios from 'axios';
import type {
  CheckVehicleResponse,
  VehiclesListResponse,
  UploadResponse,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg =
      err.response?.data?.message ||
      err.message ||
      'Erreur réseau';
    return Promise.reject(new Error(Array.isArray(msg) ? msg.join('. ') : msg));
  },
);

export const vehicleApi = {
  check: async (immatriculation: string): Promise<CheckVehicleResponse> => {
    const { data } = await api.post<CheckVehicleResponse>('/vehicles/check', {
      immatriculation,
    });
    return data;
  },

  getAll: async (): Promise<VehiclesListResponse> => {
    const { data } = await api.get<VehiclesListResponse>('/vehicles');
    return data;
  },

  upload: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post<UploadResponse>('/vehicles/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};
