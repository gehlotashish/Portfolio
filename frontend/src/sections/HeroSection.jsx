import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDown, ArrowRight, Code2, Cpu, Download, Github, Layers, Linkedin, Mail, Sparkles } from 'lucide-react';
import { portfolioApi } from '../services/api';

const HERO_ROLES = [
  'Full Stack • MERN Developer',
  'React & Node.js Engineer',
  'AI-Integrated App Builder',
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const HERO_PILLARS = [
  { icon: Code2, label: 'React & Modern UI' },
  { icon: Cpu, label: 'Node & Express APIs' },
  { icon: Layers, label: 'MongoDB Architecture' },
];

export default function HeroSection({ config }) {
  const heroRef = useRef(null);
  const [roleIndex, setRoleIndex] = useState(0);
  const [spotlightActive, setSpotlightActive] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 28 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 28 });
  const spotlightBg = useMotionTemplate`radial-gradient(520px circle at ${smoothX}px ${smoothY}px, rgba(99, 102, 241, 0.17), rgba(56, 189, 248, 0.08) 42%, transparent 72%)`;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const gridParallaxY = useTransform(scrollYProgress, [0, 1], [0, 68]);
  const portraitParallaxY = useTransform(scrollYProgress, [0, 1], [0, 26]);

  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % HERO_ROLES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const handleHeroMouseMove = (e) => {
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
    if (!spotlightActive) setSpotlightActive(true);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const downloadHref =
    config?.cvUrl && /^https?:\/\//i.test(config.cvUrl)
      ? config.cvUrl
      : portfolioApi.getCvDownloadUrl();

  return (
    <section
      ref={heroRef}
      id="home"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={() => setSpotlightActive(false)}
      className="relative hero-bg-mesh text-white overflow-hidden pt-8 pb-20 sm:pt-14 sm:pb-32"
    >
      {/* Architectural Grid Texture with subtle scroll parallax */}
      <motion.div
        style={{ y: gridParallaxY }}
        className="pointer-events-none absolute inset-0 hero-grid-pattern opacity-80"
        aria-hidden="true"
      />

      {/* Interactive Desktop Cursor Spotlight */}
      <motion.div
        style={{ background: spotlightBg }}
        animate={{ opacity: spotlightActive ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="pointer-events-none absolute inset-0 hidden lg:block"
        aria-hidden="true"
      />

      {/* Animated Ambient Mesh Glows */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.72, 0.45] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-28 -left-24 w-[28rem] h-[28rem] rounded-full bg-indigo-600/25 blur-3xl"
      />
      <motion.div
        animate={{ scale: [1.08, 0.96, 1.08], opacity: [0.5, 0.75, 0.5] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-6 -right-12 w-[32rem] h-[32rem] rounded-full bg-purple-600/25 blur-3xl"
      />
      <motion.div
        animate={{ y: [-12, 14, -12], x: [-8, 8, -8] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute bottom-16 right-1/4 w-72 h-72 rounded-full bg-sky-500/20 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Content with Staggered Entrance */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 space-y-4 sm:space-y-6"
          >
            {/* Availability + Role Glass Pill */}
            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 backdrop-blur-md text-xs font-semibold text-emerald-300 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <span>Open to Opportunities</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-medium text-indigo-200 shadow-sm max-w-full min-w-0 sm:min-w-[215px]">
                <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={HERO_ROLES[roleIndex]}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                    className="inline-block truncate"
                  >
                    {HERO_ROLES[roleIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-2">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.85rem] font-bold tracking-tight leading-[1.08] text-white">
                Hi, I&apos;m
                <span className="block gradient-text-hero mt-1.5 pb-1">Ashish Gehlot</span>
              </h1>
            </motion.div>

            <motion.p
              variants={itemVariants}
              className="text-slate-300/95 text-base sm:text-lg leading-relaxed max-w-xl"
            >
              I engineer modern, responsive, and scalable web applications with the MERN stack —
              turning complex ideas into fast, polished digital products.
            </motion.p>

            {/* Core Capability Chips */}
            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-2.5">
              {HERO_PILLARS.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-medium text-slate-200 backdrop-blur-sm"
                >
                  <Icon className="w-3.5 h-3.5 text-indigo-300" />
                  <span>{label}</span>
                </span>
              ))}
            </motion.div>

            {/* Primary Action Buttons */}
            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 pt-1 sm:pt-2">
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => scrollToSection('projects')}
                className="group gradient-btn inline-flex items-center gap-2 sm:gap-2.5 px-5 py-3 sm:px-6 sm:py-3.5 rounded-xl text-sm sm:text-base font-semibold text-white shadow-xl shadow-indigo-600/40 ring-1 ring-white/15"
              >
                <span>Explore My Work</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => scrollToSection('contact')}
                className="inline-flex items-center gap-2 px-4 py-3 sm:px-6 sm:py-3.5 rounded-xl text-sm sm:text-base font-semibold text-white bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 backdrop-blur-md transition-colors duration-200"
              >
                <Mail className="w-4 h-4 text-indigo-300" />
                <span>Contact Me</span>
              </motion.button>

              <motion.a
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                href={downloadHref}
                download="Ashish_Gehlot_CV.pdf"
                className="inline-flex items-center gap-2 px-4 py-3 sm:py-3.5 rounded-xl text-sm font-semibold text-indigo-200 hover:text-white bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-400/25 transition-colors duration-200"
              >
                <Download className="w-4 h-4 text-sky-300" />
                <span>Resume</span>
              </motion.a>
            </motion.div>

            {/* Social Links */}
            <motion.div variants={itemVariants} className="pt-3 flex flex-wrap items-center gap-4">
              <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
                Connect
              </span>
              <span className="h-px w-8 bg-white/15" aria-hidden="true" />
              <div className="flex items-center gap-2.5">
                {config?.githubUrl && (
                  <motion.a
                    whileHover={{ y: -3, scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    href={config.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Profile"
                    className="w-10 h-10 rounded-xl bg-white/[0.08] hover:bg-indigo-500/35 border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition-colors shadow-sm"
                  >
                    <Github className="w-4 h-4" />
                  </motion.a>
                )}

                {config?.linkedinUrl && (
                  <motion.a
                    whileHover={{ y: -3, scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    href={config.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Profile"
                    className="w-10 h-10 rounded-xl bg-white/[0.08] hover:bg-indigo-500/35 border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition-colors shadow-sm"
                  >
                    <Linkedin className="w-4 h-4" />
                  </motion.a>
                )}

                <motion.a
                  whileHover={{ y: -3, scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  href={config?.email ? `mailto:${config.email}` : '#contact'}
                  onClick={(e) => {
                    if (!config?.email) {
                      e.preventDefault();
                      scrollToSection('contact');
                    }
                  }}
                  aria-label="Send Email"
                  className="w-10 h-10 rounded-xl bg-white/[0.08] hover:bg-indigo-500/35 border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition-colors shadow-sm"
                >
                  <Mail className="w-4 h-4" />
                </motion.a>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Hero Developer Portrait with Glass Frame & Floating Badges */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            style={{ y: portraitParallaxY }}
            className="lg:col-span-6 flex justify-center lg:justify-end"
          >
            <div className="w-full max-w-[420px]">
              <div className="relative">
                {/* Subtle Ambient Glow Halo */}
                <div
                  className="pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-tr from-sky-500/25 via-indigo-500/20 to-purple-500/30 blur-3xl opacity-80"
                  aria-hidden="true"
                />

                {/* Subtle Frame Accent */}
                <div
                  className="pointer-events-none absolute -inset-2.5 rounded-[34px] border border-white/10 bg-gradient-to-br from-white/[0.04] to-transparent"
                  aria-hidden="true"
                />

                {/* Top-Left Floating Code Badge (over dark top-left corner, away from face) */}
                <motion.div
                  animate={{ y: [-5, 5, -5] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.06, rotate: -2 }}
                  className="hidden sm:flex items-center gap-2 absolute -top-4 left-4 z-20 px-3.5 py-2 rounded-2xl bg-[#0F173D]/95 border border-indigo-400/35 backdrop-blur-xl text-xs font-mono font-bold text-sky-300 shadow-[0_12px_30px_rgba(7,11,30,0.5)] cursor-default"
                >
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  <span>{'{ MERN }'}</span>
                </motion.div>

                {/* Crisp Native-Sized Portrait Frame (no continuous subpixel motion) */}
                <div className="relative rounded-[28px] overflow-hidden ring-1 ring-white/15 shadow-2xl shadow-indigo-950/70 bg-[#0D1333]/60">
                  <img
                    src="/images/hero-dev.jpg"
                    alt="Ashish Gehlot working at desk with laptop and code icons"
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-auto object-cover block"
                  />
                </div>
              </div>

              {/* Stack Badges cleanly below portrait so face & icons stay 100% unobstructed */}
              <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-between gap-2.5 px-1">
                <motion.div
                  whileHover={{ scale: 1.04, y: -2 }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#22164B]/90 border border-purple-400/35 backdrop-blur-xl text-xs font-mono font-bold text-purple-200 shadow-[0_10px_24px_rgba(7,11,30,0.4)] cursor-default"
                >
                  <span className="w-2 h-2 rounded-full bg-purple-400" />
                  <span>{'</> Full Stack'}</span>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.04, y: -2 }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#0D1E45]/90 border border-emerald-400/30 backdrop-blur-xl text-[11px] font-semibold text-emerald-300 shadow-[0_10px_24px_rgba(7,11,30,0.4)] cursor-default"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>React • Node • MongoDB</span>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll Cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="hidden lg:flex justify-center pt-8"
        >
          <button
            type="button"
            onClick={() => scrollToSection('about')}
            aria-label="Scroll to About section"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition-colors"
          >
            <span>Scroll to explore</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce text-indigo-300" />
          </button>
        </motion.div>
      </div>

      {/* Smooth curved wave transition into light lavender body */}
      <div className="absolute bottom-0 left-0 right-0 leading-none pointer-events-none">
        <svg
          viewBox="0 0 1440 76"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-10 sm:h-16"
          preserveAspectRatio="none"
        >
          <path
            d="M0 32C280 78 560 78 780 48C1040 12 1260 12 1440 42V76H0V32Z"
            fill="#F6F5FF"
          />
        </svg>
      </div>
    </section>
  );
}
