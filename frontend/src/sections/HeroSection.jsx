import { motion } from 'framer-motion';
import { ArrowRight, Github, Linkedin, Mail, Sparkles } from 'lucide-react';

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

export default function HeroSection({ config }) {
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative hero-bg-mesh text-white overflow-hidden pt-10 pb-24 sm:pt-14 sm:pb-32"
    >
      {/* Animated Ambient Mesh Glows */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-600/25 blur-3xl"
      />
      <motion.div
        animate={{ scale: [1.08, 0.96, 1.08], opacity: [0.5, 0.75, 0.5] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-10 right-0 w-[30rem] h-[30rem] rounded-full bg-purple-600/25 blur-3xl"
      />
      <motion.div
        animate={{ y: [-12, 14, -12], x: [-8, 8, -8] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute bottom-16 right-1/4 w-72 h-72 rounded-full bg-sky-500/20 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Content with Staggered Entrance */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 space-y-6"
          >
            <motion.div variants={itemVariants}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs sm:text-sm font-medium text-indigo-200 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
                <span>Full Stack Developer | MERN Stack Developer</span>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-1">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-bold tracking-tight leading-[1.1] text-white">
                Hi, I&apos;m
                <span className="block gradient-text-hero mt-1.5">Ashish Gehlot</span>
              </h1>
            </motion.div>

            <motion.p
              variants={itemVariants}
              className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl"
            >
              I build modern, responsive and scalable web applications using the MERN stack. I enjoy
              transforming ideas into real-world digital solutions.
            </motion.p>

            {/* Primary Action Buttons */}
            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4 pt-1">
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => scrollToSection('projects')}
                className="group gradient-btn inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-white shadow-lg shadow-indigo-600/40"
              >
                <span>Explore My Work</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => scrollToSection('contact')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-white bg-white/5 hover:bg-white/15 border border-white/20 backdrop-blur-sm transition-colors duration-200"
              >
                <Mail className="w-4 h-4 text-indigo-300" />
                <span>Contact Me</span>
              </motion.button>
            </motion.div>

            {/* Social Links */}
            <motion.div variants={itemVariants} className="pt-3">
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-3">
                Connect with me
              </p>
              <div className="flex items-center gap-3">
                {config?.githubUrl && (
                  <motion.a
                    whileHover={{ y: -3, scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    href={config.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Profile"
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-indigo-500/35 border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition-colors"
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
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-indigo-500/35 border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition-colors"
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
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-indigo-500/35 border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4" />
                </motion.a>
              </div>
            </motion.div>
          </motion.div>

          {/* Right 3D Developer Illustration with Floating Animation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
            className="lg:col-span-6 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[560px]">
              {/* Breathing Glow Halo */}
              <motion.div
                animate={{ scale: [0.98, 1.05, 0.98], opacity: [0.65, 0.95, 0.65] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-sky-500/30 via-indigo-500/25 to-purple-500/35 blur-3xl"
              />

              {/* Floating Interactive Code Badges */}
              <motion.div
                animate={{ y: [-7, 7, -7] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ scale: 1.1, rotate: -2 }}
                className="hidden sm:flex absolute -top-2 left-6 z-20 px-3.5 py-1.5 rounded-xl bg-[#1A214D]/90 border border-indigo-400/35 backdrop-blur-md text-xs font-mono font-bold text-sky-300 shadow-lg cursor-default"
              >
                {'{ MERN }'}
              </motion.div>

              <motion.div
                animate={{ y: [7, -7, 7] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ scale: 1.1, rotate: 2 }}
                className="hidden sm:flex absolute bottom-10 -left-2 z-20 px-3.5 py-1.5 rounded-xl bg-[#271B54]/90 border border-purple-400/35 backdrop-blur-md text-xs font-mono font-bold text-purple-200 shadow-lg cursor-default"
              >
                {'</> Full Stack'}
              </motion.div>

              <motion.div
                animate={{ y: [-5, 6, -5] }}
                transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                whileHover={{ scale: 1.08 }}
                className="hidden sm:flex absolute top-8 right-2 z-20 px-3 py-1.5 rounded-xl bg-[#11224D]/90 border border-sky-400/30 backdrop-blur-md text-[11px] font-semibold text-emerald-300 shadow-lg cursor-default"
              >
                React • Node • MongoDB
              </motion.div>

              {/* Softly Floating Masked Illustration */}
              <motion.div
                animate={{ y: [-4, 4, -4] }}
                transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative rounded-[32px] overflow-hidden [mask-image:radial-gradient(ellipse_at_center,black_70%,transparent_100%)]"
              >
                <img
                  src="/images/hero-dev.jpg"
                  alt="3D Developer working at desk with laptop and floating code icons"
                  fetchPriority="high"
                  className="w-full h-auto object-cover block"
                />
              </motion.div>
            </div>
          </motion.div>
        </div>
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
