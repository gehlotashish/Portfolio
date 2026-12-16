import { useState, useEffect } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Download, Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useActiveSection } from '../hooks/useActiveSection';
import { portfolioApi } from '../services/api';
import { resolveMediaUrl } from '../utils/media';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ cvUrl }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const activeSection = useActiveSection(NAV_ITEMS.map((item) => item.id));

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id) => {
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const downloadHref =
    cvUrl && /^https?:\/\//i.test(cvUrl) ? cvUrl : portfolioApi.getCvDownloadUrl();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-indigo-600 focus:text-white focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#070B1E]/90 backdrop-blur-2xl border-b border-indigo-300/15 shadow-xl shadow-[#040714]/50'
            : 'bg-[#080D22]/85 backdrop-blur-lg border-b border-white/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-[72px] flex items-center justify-between gap-4">
            {/* Brand */}
            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('home');
              }}
              className="flex items-center gap-3 group focus:outline-none"
            >
              <BrandLogo size={36} />
              <span className="font-display font-bold text-lg text-white tracking-tight group-hover:text-indigo-300 transition-colors">
                Ashish Gehlot
              </span>
            </motion.a>

            {/* Desktop Navigation with Smooth Morphing Active Pill */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                      isActive ? 'text-white' : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeNavPill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-lg gradient-btn shadow-md shadow-indigo-600/35 -z-10"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                );
              })}
            </nav>

            {/* Right CTA + Mobile Menu Toggle */}
            <div className="flex items-center gap-3">
              <motion.a
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                href={downloadHref}
                download="Ashish_Gehlot_CV.pdf"
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-400/40 bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors duration-200 hover:border-indigo-300/70 hover:shadow-md hover:shadow-indigo-500/20"
              >
                <Download className="w-4 h-4 text-indigo-300" />
                <span>Download CV</span>
              </motion.a>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors"
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* GPU-accelerated Spring Scroll Progress Indicator */}
        <div className="h-[2px] w-full bg-white/5 overflow-hidden">
          <motion.div
            style={{ scaleX }}
            className="h-full origin-left bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-500"
          />
        </div>

        {/* Animated Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="lg:hidden overflow-hidden bg-[#0B112B] border-t border-white/10"
            >
              <div className="px-4 py-4 space-y-1.5">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  return (
                    <motion.a
                      key={item.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.id);
                      }}
                      className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'gradient-btn text-white'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </motion.a>
                  );
                })}
                <div className="pt-2">
                  <a
                    href={downloadHref}
                    download="Ashish_Gehlot_CV.pdf"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl border border-indigo-400/35 bg-white/5 text-white text-sm font-medium"
                  >
                    <Download className="w-4 h-4 text-indigo-300" />
                    <span>Download CV</span>
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
