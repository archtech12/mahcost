import axios from 'axios';

// When using Vite proxy, we should use relative paths
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || localStorage.getItem('studentToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only redirect if we're not already on a login page
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('studentToken');
        localStorage.removeItem('student');
        // Use navigate instead of direct window.location to avoid popup behavior
        if (currentPath.includes('/admin')) {
          window.location.href = '/admin/login';
        } else if (currentPath.includes('/student')) {
          window.location.href = '/student/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Application API calls
export const applicationsAPI = {
  getAll: () => api.get('/applications'),
  getById: (id) => api.get(`/applications/${id}`),
  create: (data) => api.post('/applications', data),
  updateStatus: (id, statusData) => {
    // If statusData is a string, treat it as just the status
    // If it's an object, treat it as the full update data
    if (typeof statusData === 'string') {
      return api.patch(`/applications/${id}`, { status: statusData });
    } else {
      return api.patch(`/applications/${id}`, statusData);
    }
  },
  delete: (id) => api.delete(`/applications/${id}`),
  checkStatus: (data) => api.post('/applications/status', data),
  getDashboardData: () => api.get('/admin/dashboard'),
  export: () => api.post('/admin/applications/export', {}, { responseType: 'blob' }),
  import: (formData) => api.post('/admin/applications/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  generateLetter: (id) => api.get(`/admin/applications/${id}/letter`, { responseType: 'blob' }),
};

// Payments API calls
export const paymentsAPI = {
  initialize: (applicationId, email) => api.post('/payments/initialize', { applicationId, email }),
  initializeFee: (feeId, studentId, email, metadata) => api.post('/payments/initialize-fee', { feeId, studentId, email, metadata }),
  verify: (reference) => api.post('/payments/verify', { reference }),
  getStatus: (reference) => api.get(`/payments/status/${reference}`),
  getAll: (params) => api.get('/payments', { params }),
};

// Auth API calls
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  verify: () => api.get('/auth/verify'),
};

// Programs API calls
export const programsAPI = {
  getAll: () => api.get('/programs'),
  getById: (id) => api.get(`/programs/${id}`),
  create: (data) => api.post('/programs', data),
  update: (id, data) => api.put(`/programs/${id}`, data),
  delete: (id) => api.delete(`/programs/${id}`),
};

// Users API calls
export const usersAPI = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  updatePassword: (id, password) => api.patch(`/users/${id}/password`, { password }),
};

// Inquiries API calls
export const inquiriesAPI = {
  create: (data) => api.post('/inquiries', data),
  getAll: () => api.get('/inquiries'),
  getById: (id) => api.get(`/inquiries/${id}`),
  update: (id, data) => api.patch(`/inquiries/${id}`, data),
  delete: (id) => api.delete(`/inquiries/${id}`),
};

// Students API calls
export const studentsAPI = {
  getAll: () => api.get('/admin/students'),
  getById: (id) => api.get(`/admin/students/${id}`),
  create: (data) => api.post('/admin/students', data),
  update: (id, data) => api.put(`/admin/students/${id}`, data),
  delete: (id) => api.delete(`/admin/students/${id}`),
  createFromApplication: (applicationId) => api.post(`/admin/students/create-student-from-application/${applicationId}`),
  createBulk: () => api.post('/admin/students/create-students-bulk'),
};

export default api;