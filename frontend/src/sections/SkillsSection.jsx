import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import TechIcon from '../components/TechIcon';

const CATEGORIES = ['All', 'Frontend', 'Backend', 'Database', 'Tools'];

const CATEGORY_STYLES = {
  Frontend: 'bg-sky-50 text-sky-700 border-sky-200/80',
  Backend: 'bg-violet-50 text-violet-700 border-violet-200/80',
  Database: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Tools: 'bg-amber-50 text-amber-700 border-amber-200/80',
};

export default function SkillsSection({ skills = [] }) {
  const scrollContainerRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredSkills = useMemo(() => {
    if (activeCategory === 'All') return skills;
    return skills.filter((s) => s.category === activeCategory);
  }, [skills, activeCategory]);

  const trackItems = useMemo(() => {
    if (filteredSkills.length === 0) return [];
    const base =
      filteredSkills.length < 6
        ? [...filteredSkills, ...filteredSkills, ...filteredSkills]
        : filteredSkills;
    return [...base, ...base];
  }, [filteredSkills]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || trackItems.length === 0) return;

    container.scrollLeft = 0;
    let animationFrameId;
    let lastTime = performance.now();
    const speedPxPerSec = 42;

    const step = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (!isPaused && container) {
        container.scrollLeft += speedPxPerSec * dt;
        const halfWidth = container.scrollWidth / 2;
        if (halfWidth > 0 && container.scrollLeft >= halfWidth) {
          container.scrollLeft -= halfWidth;
        }
      }
      animationFrameId = requestAnimationFrame(step);
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPaused, trackItems]);

  const handleArrowScroll = (direction) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const stepAmount = 260;
    const halfWidth = container.scrollWidth / 2;

    if (direction === 'left' && container.scrollLeft <= 10 && halfWidth > 0) {
      container.scrollLeft += halfWidth;
    }

    container.scrollBy({
      left: direction === 'left' ? -stepAmount : stepAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section id="skills" className="py-12 sm:py-16 bg-[#F6F5FF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          badge="MY SKILLS"
          title="Technologies I Work With"
          subtitle="Core technologies, frameworks, databases, and developer tools I use to architect and build MERN stack applications."
        />

        {/* Category Filter Tabs with Morphing Pill */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`relative px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 ${
                  active
                    ? 'text-white'
                    : 'bg-white text-slate-600 border border-indigo-100 hover:border-indigo-300 hover:text-indigo-700'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="skillCategoryPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full gradient-btn shadow-md shadow-indigo-500/25"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          className="relative group"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Left Navigation Arrow */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => handleArrowScroll('left')}
            aria-label="Scroll skills left"
            className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 border border-indigo-100 shadow-lg flex items-center justify-center text-slate-700 hover:text-indigo-600 hover:border-indigo-300 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </motion.button>

          {/* Right Navigation Arrow */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => handleArrowScroll('right')}
            aria-label="Scroll skills right"
            className="absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 border border-indigo-100 shadow-lg flex items-center justify-center text-slate-700 hover:text-indigo-600 hover:border-indigo-300 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </motion.button>

          {/* Gradient Edge Masks */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#F6F5FF] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#F6F5FF] to-transparent z-10" />

          {/* Infinite Horizontal Scroll Track */}
          <div
            ref={scrollContainerRef}
            className="flex gap-4 overflow-x-auto no-scrollbar py-4 px-4"
            aria-label="Technologies horizontal carousel"
          >
            {trackItems.map((skill, idx) => {
              const badgeStyle =
                CATEGORY_STYLES[skill.category] || 'bg-indigo-50 text-indigo-700 border-indigo-200';
              return (
                <motion.div
                  key={`${skill._id || skill.name}-${activeCategory}-${idx}`}
                  whileHover={{ y: -8, scale: 1.04 }}
                  transition={{ type: 'spring', stiffness: 340, damping: 22 }}
                  className="relative overflow-hidden shrink-0 w-[158px] sm:w-[172px] bg-white rounded-2xl border border-indigo-100/80 shadow-card p-5 flex flex-col items-center text-center gap-3 hover:shadow-card-hover hover:border-indigo-300/90 transition-all"
                >
                  <motion.div
                    whileHover={{ rotate: [0, -6, 6, 0] }}
                    transition={{ duration: 0.45 }}
                    className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/60 border border-indigo-100/70 flex items-center justify-center shadow-sm"
                  >
                    <TechIcon iconKey={skill.iconKey} name={skill.name} category={skill.category} />
                  </motion.div>
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-sm text-[#131936] tracking-tight">
                      {skill.name}
                    </h3>
                    <span
                      className={`inline-block text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${badgeStyle}`}
                    >
                      {skill.category}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Subtle status bar */}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-indigo-300 text-slate-600 hover:text-indigo-600 transition-colors shadow-sm"
          >
            {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            <span>{isPaused ? 'Resume Auto-Scroll' : 'Hover to Pause'}</span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
