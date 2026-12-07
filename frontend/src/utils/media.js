export const resolveMediaUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const backendOrigin = import.meta.env.VITE_BACKEND_URL || '';
  if (path.startsWith('/uploads/') && backendOrigin) {
    return `${backendOrigin}${path}`;
  }
  return path;
};
