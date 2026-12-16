import { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import HeroSection from '../sections/HeroSection';
import AboutSection from '../sections/AboutSection';
import SkillsSection from '../sections/SkillsSection';
import ProjectsSection from '../sections/ProjectsSection';
import ExperienceSection from '../sections/ExperienceSection';
import EducationSection from '../sections/EducationSection';
import ContactSection from '../sections/ContactSection';
import FooterSection from '../sections/FooterSection';
import { portfolioApi } from '../services/api';
import { getInitialPortfolioData, saveLivePortfolioCache } from '../utils/portfolioCache';

export default function HomePage() {
  const [data, setData] = useState(getInitialPortfolioData);
  const retryTimerRef = useRef(null);
  const lastFetchAtRef = useRef(0);

  const loadLivePortfolio = useCallback(async (attempt = 0) => {
    lastFetchAtRef.current = Date.now();
    const results = await Promise.allSettled([
      portfolioApi.getConfig(),
      portfolioApi.getProjects(),
      portfolioApi.getSkills(),
      portfolioApi.getExperiences(),
      portfolioApi.getEducations(),
    ]);

    const [configRes, projectsRes, skillsRes, experiencesRes, educationsRes] = results;

    setData((prev) => {
      const next = {
        ...prev,
        ...(configRes.status === 'fulfilled' && configRes.value ? { config: configRes.value } : {}),
        ...(projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value)
          ? { projects: projectsRes.value }
          : {}),
        ...(skillsRes.status === 'fulfilled' && Array.isArray(skillsRes.value)
          ? { skills: skillsRes.value }
          : {}),
        ...(experiencesRes.status === 'fulfilled' && Array.isArray(experiencesRes.value)
          ? { experiences: experiencesRes.value }
          : {}),
        ...(educationsRes.status === 'fulfilled' && Array.isArray(educationsRes.value)
          ? { educations: educationsRes.value }
          : {}),
      };
      if (results.some((r) => r.status === 'fulfilled')) {
        saveLivePortfolioCache(next);
      }
      return next;
    });

    const hasFailure = results.some((r) => r.status === 'rejected');
    if (hasFailure && attempt < 2) {
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      retryTimerRef.current = setTimeout(() => {
        loadLivePortfolio(attempt + 1);
      }, (attempt + 1) * 1500);
    }
  }, []);

  useEffect(() => {
    loadLivePortfolio(0);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastFetchAtRef.current > 4000) {
        loadLivePortfolio(0);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    };
  }, [loadLivePortfolio]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5FF]">
      <Navbar cvUrl={data.config?.cvUrl} />

      <main id="main-content" className="flex-1">
        {/* Strict Section Order */}
        <HeroSection config={data.config} />
        <AboutSection
          config={data.config}
          projectCount={data.projects.length}
          skillCount={data.skills.length}
        />
        <SkillsSection skills={data.skills} />
        <ProjectsSection projects={data.projects} />
        <ExperienceSection experiences={data.experiences} />
        <EducationSection educations={data.educations} />
        <ContactSection config={data.config} />
      </main>

      <FooterSection config={data.config} />
    </div>
  );
}
