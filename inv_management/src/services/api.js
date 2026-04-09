import axios from 'axios';

const API_BASE = 'http://localhost:5001/api';

const apiClient = axios.create({
  baseURL: API_BASE,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getProducts = () => apiClient.get('/products');
export const addProduct = (product) => apiClient.post('/products', product);
export const updateStock = (id, stock) => apiClient.put(`/products/${id}/stock`, { stock });

export const api = { getProducts, addProduct, updateStock };


