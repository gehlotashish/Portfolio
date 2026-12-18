import { motion } from 'framer-motion';
import { ArrowUp, Github, Linkedin, Mail, Phone } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const QUICK_LINKS = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Experience', id: 'experience' },
  { label: 'Education', id: 'education' },
  { label: 'Contact', id: 'contact' },
];

const FOOTER_TECH = ['React.js', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs'];

export default function FooterSection({ config }) {
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative footer-bg-mesh text-slate-300 pt-14 sm:pt-16 pb-20 sm:pb-8 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 hero-grid-pattern opacity-45" aria-hidden="true" />
      {/* Subtle top curve transitioning from light lavender */}
      <div className="absolute top-0 left-0 right-0 leading-none pointer-events-none">
        <svg
          viewBox="0 0 1440 52"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-8 sm:h-12"
          preserveAspectRatio="none"
        >
          <path d="M0 0H1440V16C1160 52 340 52 0 16V0Z" fill="#F6F5FF" />
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10"
        >
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo size={38} />
              <div>
                <h3 className="font-display font-bold text-lg text-white leading-tight">
                  Ashish Gehlot
                </h3>
                <p className="text-xs text-indigo-300 font-medium">Full Stack Developer</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Building modern, scalable, and user-centric web applications using the MERN stack.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {config?.githubUrl && (
                <motion.a
                  whileHover={{ y: -3, scale: 1.1 }}
                  whileTap={{ scale: 0.94 }}
                  href={config.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-indigo-500/40 border border-white/10 flex items-center justify-center text-slate-200 transition-colors"
                >
                  <Github className="w-4 h-4" />
                </motion.a>
              )}
              {config?.linkedinUrl && (
                <motion.a
                  whileHover={{ y: -3, scale: 1.1 }}
                  whileTap={{ scale: 0.94 }}
                  href={config.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-indigo-500/40 border border-white/10 flex items-center justify-center text-slate-200 transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </motion.a>
              )}
              <motion.a
                whileHover={{ y: -3, scale: 1.1 }}
                whileTap={{ scale: 0.94 }}
                href={config?.email ? `mailto:${config.email}` : '#contact'}
                onClick={(e) => {
                  if (!config?.email) {
                    e.preventDefault();
                    scrollToSection('contact');
                  }
                }}
                aria-label="Email"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-indigo-500/40 border border-white/10 flex items-center justify-center text-slate-200 transition-colors"
              >
                <Mail className="w-4 h-4" />
              </motion.a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-white text-base mb-4">Quick Links</h4>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              {QUICK_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.id);
                    }}
                    className="inline-block text-slate-400 hover:text-white hover:translate-x-1 transition-all duration-200"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Technologies */}
          <div>
            <h4 className="font-display font-semibold text-white text-base mb-4">Technologies</h4>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              {FOOTER_TECH.map((tech) => (
                <li key={tech} className="text-slate-400">
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Connect With Me */}
          <div>
            <h4 className="font-display font-semibold text-white text-base mb-4">
              Connect With Me
            </h4>
            <ul className="space-y-3 text-sm">
              {config?.githubUrl && (
                <li>
                  <a
                    href={config.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors"
                  >
                    <Github className="w-4 h-4 text-indigo-400" />
                    <span>GitHub</span>
                  </a>
                </li>
              )}
              {config?.linkedinUrl && (
                <li>
                  <a
                    href={config.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors"
                  >
                    <Linkedin className="w-4 h-4 text-sky-400" />
                    <span>LinkedIn</span>
                  </a>
                </li>
              )}
              <li>
                <a
                  href={config?.email ? `mailto:${config.email}` : '#contact'}
                  onClick={(e) => {
                    if (!config?.email) {
                      e.preventDefault();
                      scrollToSection('contact');
                    }
                  }}
                  className="inline-flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-violet-400 shrink-0" />
                  <span>{config?.email || 'Email via Contact Form'}</span>
                </a>
              </li>
              {config?.phone && (
                <li>
                  <a
                    href={`tel:${config.phone}`}
                    className="inline-flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors"
                  >
                    <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{config.phone}</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </motion.div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-400 sm:pr-16">
          <p>
            Copyright © 2026 Ashish Gehlot. <span className="text-slate-500">All Rights Reserved.</span>
          </p>
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={scrollToTop}
            aria-label="Back to Top"
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-full gradient-btn text-white text-xs font-semibold shadow-lg shadow-indigo-600/30"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
          </motion.button>
        </div>
      </div>
    </footer>
  );
}
