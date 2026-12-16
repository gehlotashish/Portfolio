import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('ag_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = String(error.config?.url || '');
    const isCredentialCheck =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/password');

    if (error.response?.status === 401 && !isCredentialCheck) {
      sessionStorage.removeItem('ag_admin_token');
      window.dispatchEvent(new CustomEvent('ag:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export const portfolioApi = {
  getConfig: () => api.get('/config').then((r) => r.data.data),
  getProjects: (featuredOnly = false) =>
    api.get('/projects', { params: featuredOnly ? { featured: true } : {} }).then((r) => r.data.data),
  getSkills: () => api.get('/skills').then((r) => r.data.data),
  getExperiences: () => api.get('/experience').then((r) => r.data.data),
  getEducations: () => api.get('/education').then((r) => r.data.data),
  submitContact: (payload) => api.post('/contact', payload).then((r) => r.data),
  getCvDownloadUrl: () => `${API_BASE}/config/cv`,
  fetchCvPreviewBlobUrl: async ({ generatedOnly = false } = {}) => {
    const res = await api.get('/config/cv', {
      params: { inline: 1, ...(generatedOnly ? { source: 'generated' } : {}) },
      responseType: 'blob',
    });
    return URL.createObjectURL(res.data);
  },
};

export const adminApi = {
  login: (credentials) => api.post('/auth/login', credentials).then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data.admin),
  updatePassword: (payload) => api.put('/auth/password', payload).then((r) => r.data),
  getDashboardStats: () => api.get('/dashboard/stats').then((r) => r.data.data),

  // Projects
  createProject: (formData) =>
    api.post('/projects', formData).then((r) => r.data.data),
  updateProject: (id, formData) =>
    api.put(`/projects/${id}`, formData).then((r) => r.data.data),
  toggleProjectFeatured: (id) => api.patch(`/projects/${id}/featured`).then((r) => r.data.data),
  deleteProject: (id) => api.delete(`/projects/${id}`).then((r) => r.data),
  reorderProjects: (orderedIds) => api.patch('/projects/reorder', { orderedIds }).then((r) => r.data),

  // Skills
  createSkill: (data) => api.post('/skills', data).then((r) => r.data.data),
  updateSkill: (id, data) => api.put(`/skills/${id}`, data).then((r) => r.data.data),
  deleteSkill: (id) => api.delete(`/skills/${id}`).then((r) => r.data),
  reorderSkills: (orderedIds) => api.patch('/skills/reorder', { orderedIds }).then((r) => r.data),

  // Experience
  createExperience: (data) => api.post('/experience', data).then((r) => r.data.data),
  updateExperience: (id, data) => api.put(`/experience/${id}`, data).then((r) => r.data.data),
  deleteExperience: (id) => api.delete(`/experience/${id}`).then((r) => r.data),
  reorderExperiences: (orderedIds) =>
    api.patch('/experience/reorder', { orderedIds }).then((r) => r.data),

  // Education
  createEducation: (data) => api.post('/education', data).then((r) => r.data.data),
  updateEducation: (id, data) => api.put(`/education/${id}`, data).then((r) => r.data.data),
  deleteEducation: (id) => api.delete(`/education/${id}`).then((r) => r.data),
  reorderEducations: (orderedIds) =>
    api.patch('/education/reorder', { orderedIds }).then((r) => r.data),

  // Audit Logs
  getAuditLogs: (params = {}) => api.get('/audit', { params }).then((r) => r.data.data),

  // Messages
  getMessages: () => api.get('/contact').then((r) => r.data.data),
  markMessageRead: (id, isRead) => api.patch(`/contact/${id}/read`, { isRead }).then((r) => r.data.data),
  deleteMessage: (id) => api.delete(`/contact/${id}`).then((r) => r.data),

  // Site Config
  updateConfig: (data) => {
    // Let Axios/browser set the multipart boundary automatically for FormData.
    return api.put('/config', data).then((r) => r.data.data);
  },
};

export default api;
