
import axios from 'axios';
import { API_URL } from './config'; // Importamos la variable global

// Crear una instancia de Axios con configuración global
const axiosInstance = axios.create({
  baseURL: API_URL, // URL base de la API
  timeout: 25000, // Tiempo máximo de espera para las solicitudes
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para solicitudes
axiosInstance.interceptors.request.use(
  (config) => {
    // Agregar token de autenticación si está disponible
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para respuestas
axiosInstance.interceptors.response.use(
  (response) => {
    // Si la respuesta es exitosa, devolver los datos
    return response.data;
  },
  (error) => {
    // Manejar errores globales
    if (error.response) {
      // El servidor respondió con un estado fuera del rango 2xx
      console.error('Error de servidor:', error.response.data);
    } else if (error.request) {
      // La solicitud fue hecha pero no se recibió respuesta
      console.error('Sin respuesta del servidor:', error.request);
    } else {
      // Otro tipo de error
      console.error('Error desconocido:', error.message);
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
