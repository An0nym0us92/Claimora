import axios from 'axios';
import { env } from '../env';

export const getApiBaseUrl = (): string => {
  const base = env.VITE_API_BASE_URL.replace(/\/+$/, '');
  return `${base}/api/v1`;
};

// Separate axios instance without interceptors to prevent infinite refresh loops
export const refreshClient = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true, // Send HttpOnly refresh cookie
  timeout: 10000,
});
