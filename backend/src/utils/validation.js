export const pickAllowedFields = (source = {}, allowedFields = []) => {
  const picked = {};
  for (const field of allowedFields) {
    if (source[field] !== undefined) {
      picked[field] = source[field];
    }
  }
  return picked;
};

export const sanitizeUrlField = (
  value,
  { fieldName = 'URL', allowRelativeMedia = false, allowDataImage = false } = {}
) => {
  const trimmed = String(value || '').trim();
  if (!trimmed) return '';

  if (
    allowRelativeMedia &&
    !trimmed.includes('..') &&
    (trimmed.startsWith('/uploads/') ||
      trimmed.startsWith('/images/') ||
      trimmed.startsWith('/videos/'))
  ) {
    return trimmed;
  }

  if (allowDataImage && /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    // Fall through to validation error
  }

  const err = new Error(`${fieldName} must be a valid http:// or https:// URL`);
  err.statusCode = 400;
  throw err;
};

export const parseNonNegativeOrder = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.floor(num);
};
