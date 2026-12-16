import fallbackPortfolioData from '../data/fallbackPortfolioData';

const CACHE_KEY = 'ag_live_portfolio_v1';

export const getInitialPortfolioData = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return fallbackPortfolioData;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallbackPortfolioData;
    return {
      ...fallbackPortfolioData,
      ...(parsed.config ? { config: { ...fallbackPortfolioData.config, ...parsed.config } } : {}),
      ...(Array.isArray(parsed.projects) && parsed.projects.length > 0
        ? { projects: parsed.projects }
        : {}),
      ...(Array.isArray(parsed.skills) && parsed.skills.length > 0
        ? { skills: parsed.skills }
        : {}),
      ...(Array.isArray(parsed.experiences) ? { experiences: parsed.experiences } : {}),
      ...(Array.isArray(parsed.educations) ? { educations: parsed.educations } : {}),
    };
  } catch {
    return fallbackPortfolioData;
  }
};

export const saveLivePortfolioCache = (snapshot) => {
  try {
    if (!snapshot || typeof snapshot !== 'object') return;
    const payload = {
      config: snapshot.config,
      projects: snapshot.projects,
      skills: snapshot.skills,
      experiences: snapshot.experiences,
      educations: snapshot.educations,
      updatedAt: Date.now(),
    };
    const serialized = JSON.stringify(payload);
    if (serialized.length <= 2_500_000) {
      localStorage.setItem(CACHE_KEY, serialized);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};
