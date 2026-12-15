const getBackendOrigin = () => {
  if (import.meta.env.VITE_BACKEND_URL) {
    return import.meta.env.VITE_BACKEND_URL.replace(/\/+$/, '');
  }
  const apiUrl = import.meta.env.VITE_API_URL || '';
  if (/^https?:\/\//i.test(apiUrl)) {
    return apiUrl.replace(/\/api\/?$/, '');
  }
  return '';
};

export const resolveMediaUrl = (path) => {
  if (!path || typeof path !== 'string') return '';
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (/^(javascript|vbscript):/i.test(trimmed)) {
    return '';
  }
  if (/^(https?:\/\/|data:image\/)/i.test(trimmed)) {
    return trimmed;
  }
  const backendOrigin = getBackendOrigin();
  if (trimmed.startsWith('/uploads/') && backendOrigin) {
    return `${backendOrigin}${trimmed}`;
  }
  return trimmed;
};
