import { useEffect, useState } from 'react';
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
import fallbackPortfolioData from '../data/fallbackPortfolioData';

export default function HomePage() {
  const [data, setData] = useState(fallbackPortfolioData);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      portfolioApi.getConfig(),
      portfolioApi.getProjects(),
      portfolioApi.getSkills(),
      portfolioApi.getExperiences(),
      portfolioApi.getEducations(),
    ])
      .then(([config, projects, skills, experiences, educations]) => {
        if (!cancelled) setData({ ...fallbackPortfolioData, config, projects, skills, experiences, educations });
      })
      .catch(() => {
        // Static fallback data stays visible when the API is asleep or unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, []);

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
