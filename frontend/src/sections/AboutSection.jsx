import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Clock,
  Copy,
  FolderGit2,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  User,
} from 'lucide-react';

function AnimatedStatValue({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const match = String(value).match(/^(\d+)(.*)$/);
  const numericTarget = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : '';

  const [displayNum, setDisplayNum] = useState(numericTarget !== null ? numericTarget : value);
  const currentNumRef = useRef(numericTarget ?? 0);

  useEffect(() => {
    if (!inView || numericTarget === null) return;
    const startFrom = currentNumRef.current === numericTarget ? 0 : currentNumRef.current;
    const controls = animate(startFrom, numericTarget, {
      duration: 0.9,
      ease: 'easeOut',
      onUpdate: (latest) => {
        const rounded = Math.round(latest);
        currentNumRef.current = rounded;
        setDisplayNum(rounded);
      },
    });
    return () => controls.stop();
  }, [inView, numericTarget]);

  return (
    <span ref={ref}>
      {numericTarget !== null ? `${displayNum}${suffix}` : value}
    </span>
  );
}

export default function AboutSection({ config, projectCount, skillCount }) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    if (!config?.email) return;
    try {
      await navigator.clipboard?.writeText(config.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const personalInfo = [
    { icon: User, label: 'Name', value: 'Ashish Gehlot' },
    { icon: GraduationCap, label: 'Education', value: 'B.Tech Computer Science' },
    { icon: MapPin, label: 'Location', value: config?.location || 'Indore, Madhya Pradesh' },
    { icon: Briefcase, label: 'Role', value: 'Full Stack Developer' },
    {
      icon: Mail,
      label: 'Email',
      value: config?.email || 'Available via Contact Form',
      href: config?.email ? `mailto:${config.email}` : '#contact',
      copyable: Boolean(config?.email),
    },
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const stats = [
    {
      label: 'Projects Developed',
      value: config?.projectsCount || String(projectCount ?? 3),
      targetId: 'projects',
      icon: FolderGit2,
      cardClass: 'bg-gradient-to-br from-[#F4EEFF] to-[#EAE3FF] border-indigo-200/70',
      textClass: 'text-indigo-600',
      iconBg: 'bg-indigo-600/15 text-indigo-600',
    },
    {
      label: 'Years of Learning',
      value: config?.yearsOfLearning || 'Configurable',
      targetId: 'education',
      icon: GraduationCap,
      cardClass: 'bg-gradient-to-br from-[#EAFBF4] to-[#DCF6EC] border-emerald-200/70',
      textClass: 'text-emerald-600',
      iconBg: 'bg-emerald-600/15 text-emerald-600',
    },
    {
      label: 'Internship Experience',
      value: config?.internshipExperience || '5 Months',
      targetId: 'experience',
      icon: Clock,
      cardClass: 'bg-gradient-to-br from-[#FFF6EB] to-[#FFEDD8] border-amber-200/70',
      textClass: 'text-amber-600',
      iconBg: 'bg-amber-600/15 text-amber-600',
    },
    {
      label: 'Technologies',
      value: config?.technologiesCount || String(skillCount ?? 15),
      targetId: 'skills',
      icon: Layers,
      cardClass: 'bg-gradient-to-br from-[#EEF5FF] to-[#E0ECFF] border-sky-200/70',
      textClass: 'text-sky-600',
      iconBg: 'bg-sky-600/15 text-sky-600',
    },
  ];

  return (
    <section id="about" className="py-12 sm:py-16 bg-[#F6F5FF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden section-card-surface rounded-[24px] sm:rounded-[30px] p-4 sm:p-8 lg:p-10 xl:p-11"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="origin-left pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400"
            aria-hidden="true"
          />
          {/* 3-Column Reference Layout: Illustration | Bio & Personal Info | 2x2 Pastel Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Illustration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-3 flex justify-center"
            >
              <motion.div
                whileHover={{ scale: 1.03, rotate: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="relative w-full max-w-[270px] aspect-square rounded-[26px] overflow-hidden bg-gradient-to-br from-indigo-50 to-purple-100 border border-indigo-200/70 shadow-lg shadow-indigo-500/10 p-1.5"
              >
                <img
                  src="/images/about-dev.jpg"
                  alt="Ashish Gehlot 3D Developer Illustration"
                  loading="lazy"
                  className="w-full h-full object-cover rounded-[20px]"
                />
              </motion.div>
            </motion.div>

            {/* Middle Bio + Personal Info */}
            <div className="lg:col-span-4 xl:col-span-5 space-y-5">
              <div>
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.14em] uppercase bg-indigo-50 text-indigo-700 border border-indigo-200/70 mb-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <span>ABOUT ME</span>
                </span>
                <h2 className="font-display text-3xl sm:text-[2.2rem] font-bold text-[#131936] tracking-tight">
                  Get to know me!
                </h2>
                <p className="mt-3 text-slate-600 text-sm sm:text-[15px] leading-relaxed">
                  I am a Computer Science graduate and aspiring Full Stack Developer passionate
                  about building modern web applications, solving problems and learning new
                  technologies.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                {personalInfo.map(({ icon: Icon, label, value, href, copyable }, idx) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    className="flex items-center justify-between gap-2 text-sm px-3.5 py-2 rounded-xl bg-slate-50/80 hover:bg-indigo-50/50 border border-slate-100 hover:border-indigo-200/70 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-white text-indigo-600 border border-indigo-100 shadow-sm flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-800">{label}: </span>
                        {href ? (
                          <a href={href} className="text-indigo-600 hover:underline break-all font-medium">
                            {value}
                          </a>
                        ) : (
                          <span className="text-slate-600">{value}</span>
                        )}
                      </div>
                    </div>
                    {copyable && (
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-white hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200/80 transition-colors"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right 2x2 Pastel Statistics Cards */}
            <div className="lg:col-span-5 xl:col-span-4 grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 sm:gap-4">
              {stats.map((stat, idx) => {
                const Icon = stat.icon;
                const isLongText = stat.value.length > 6;
                return (
                  <motion.a
                    key={stat.label}
                    href={`#${stat.targetId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(stat.targetId);
                    }}
                    initial={{ opacity: 0, y: 18, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    whileHover={{ y: -6, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    aria-label={`${stat.label}: ${stat.value} — Jump to ${stat.targetId} section`}
                    className={`group rounded-2xl border p-3.5 sm:p-4 xl:p-5 flex flex-col justify-between min-h-[110px] sm:min-h-[124px] min-w-0 transition-shadow duration-200 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${stat.cardClass}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`font-display font-bold leading-tight ${stat.textClass} ${
                          isLongText ? 'text-base sm:text-lg' : 'text-2xl sm:text-[1.75rem]'
                        }`}
                      >
                        <AnimatedStatValue value={stat.value} />
                      </span>
                      <div
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 ${stat.iconBg}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1.5 mt-3 min-w-0">
                      <p className="text-[11px] sm:text-xs font-semibold text-slate-700 leading-snug break-words">
                        {stat.label}
                      </p>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                    </div>
                  </motion.a>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
