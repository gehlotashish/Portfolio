import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone } from 'lucide-react';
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

  const quickPhone = String(data.config?.phone || '').trim();
  const quickEmail = String(data.config?.email || '').trim();
  const phoneHref = quickPhone ? `tel:${quickPhone.replace(/[^\d+]/g, '')}` : '#contact';
  const emailHref = quickEmail ? `mailto:${quickEmail}` : '#contact';

  const scrollToContact = (e) => {
    e.preventDefault();
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
        <EducationSection educations={data.educations} certifications={data.certifications} />
        <ContactSection config={data.config} />
      </main>

      <FooterSection config={data.config} />

      {/* Corner Quick Action Dock: Call & Email */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.6, type: 'spring', stiffness: 280, damping: 22 }}
        className="fixed bottom-3.5 right-3.5 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-2 sm:gap-2.5"
      >
        <motion.a
          whileHover={{ scale: 1.08, y: -2 }}
          whileTap={{ scale: 0.94 }}
          href={phoneHref}
          onClick={!quickPhone ? scrollToContact : undefined}
          aria-label="Quick Call"
          title={quickPhone ? `Call ${quickPhone}` : 'Contact via form'}
          className="group relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-xl shadow-emerald-600/30 ring-1 ring-white/25 flex items-center justify-center transition-colors"
        >
          <span className="pointer-events-none hidden sm:block absolute right-14 px-2.5 py-1 rounded-lg bg-[#0B1026]/90 text-white text-xs font-semibold whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shadow-md">
            Call Now
          </span>
          <Phone className="w-4 h-4 sm:w-5 sm:h-5" />
        </motion.a>

        <motion.a
          whileHover={{ scale: 1.08, y: -2 }}
          whileTap={{ scale: 0.94 }}
          href={emailHref}
          onClick={!quickEmail ? scrollToContact : undefined}
          aria-label="Quick Email"
          title={quickEmail ? `Email ${quickEmail}` : 'Contact via form'}
          className="group relative w-10 h-10 sm:w-12 sm:h-12 rounded-full gradient-btn text-white shadow-xl shadow-indigo-600/35 ring-1 ring-white/25 flex items-center justify-center"
        >
          <span className="pointer-events-none hidden sm:block absolute right-14 px-2.5 py-1 rounded-lg bg-[#0B1026]/90 text-white text-xs font-semibold whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shadow-md">
            Email Me
          </span>
          <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
        </motion.a>
      </motion.div>
    </div>
  );
}
