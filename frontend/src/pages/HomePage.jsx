import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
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

export default function HomePage() {
  const [data, setData] = useState({
    config: null,
    projects: [],
    skills: [],
    experiences: [],
    educations: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPortfolio = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [config, projects, skills, experiences, educations] = await Promise.all([
        portfolioApi.getConfig(),
        portfolioApi.getProjects(),
        portfolioApi.getSkills(),
        portfolioApi.getExperiences(),
        portfolioApi.getEducations(),
      ]);
      setData({ config, projects, skills, experiences, educations });
    } catch (err) {
      setError('Failed to connect to portfolio server. Please ensure the backend API is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  if (loading) {
    return (
      <div className="min-h-screen hero-bg-mesh flex flex-col items-center justify-center text-white gap-4">
        <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
        <p className="text-sm font-medium text-indigo-200 tracking-wide">
          Loading Ashish Gehlot&apos;s Portfolio...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5FF]">
      <Navbar cvUrl={data.config?.cvUrl} />

      {error && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-center justify-center gap-3 text-xs sm:text-sm text-amber-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadPortfolio}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-200/70 hover:bg-amber-200 text-amber-900 font-semibold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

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
