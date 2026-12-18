import { useEffect } from 'react';

const DEFAULT_ADMIN_PATH = '/ashish-control-panel';

const normalizeAdminPath = (value) => {
  const cleaned = String(value || '')
    .trim()
    .replace(/^\/+|\/+$/g, '');
  if (!cleaned || cleaned.toLowerCase() === 'admin') {
    return DEFAULT_ADMIN_PATH;
  }
  return `/${cleaned}`;
};

export const ADMIN_BASE_PATH = normalizeAdminPath(import.meta.env.VITE_ADMIN_PATH);
export const ADMIN_LOGIN_PATH = `${ADMIN_BASE_PATH}/login`;

export function useNoIndexMeta() {
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    const created = !meta;
    const prevContent = meta?.getAttribute('content') || '';
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');
    return () => {
      if (created) {
        meta.remove();
      } else {
        meta.setAttribute('content', prevContent);
      }
    };
  }, []);
}
