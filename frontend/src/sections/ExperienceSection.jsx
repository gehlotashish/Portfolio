import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Briefcase, Calendar, CheckCircle2, MapPin } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';

export default function ExperienceSection({ experiences = [] }) {
  const timelineRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 82%', 'end 58%'],
  });
  const spineScaleY = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <section id="experience" className="py-12 sm:py-16 bg-[#F6F5FF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          badge="PROFESSIONAL EXPERIENCE"
          title="Work &amp; Internship Experience"
          subtitle="Hands-on industry experience building responsive web interfaces and improving frontend user journeys."
        />

        <div ref={timelineRef} className="max-w-4xl mx-auto relative">
          {/* Background track + Scroll-Driven Animated Timeline Spine */}
          <div
            className="absolute left-3.5 sm:left-8 top-4 bottom-4 w-0.5 bg-indigo-100"
            aria-hidden="true"
          />
          <motion.div
            style={{ scaleY: spineScaleY }}
            className="origin-top absolute left-3.5 sm:left-8 top-4 bottom-4 w-0.5 bg-gradient-to-b from-indigo-500 via-violet-500 to-sky-400"
            aria-hidden="true"
          />

          <div className="space-y-8">
            {experiences.map((exp, idx) => (
              <motion.div
                key={exp._id || `${exp.company}-${idx}`}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="relative pl-10 sm:pl-20"
              >
                {/* Pulsing Timeline Dot */}
                <motion.div
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20, delay: idx * 0.1 }}
                  className="absolute left-0.5 sm:left-5 top-5 sm:top-6 w-7 h-7 rounded-full gradient-btn text-white flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-4 ring-[#F6F5FF]"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                </motion.div>

                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="section-card-surface rounded-[22px] sm:rounded-[26px] border border-indigo-100/80 p-4 sm:p-8 hover:shadow-card-hover hover:border-indigo-200 transition-all duration-300"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-2">
                        {exp.company}
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#131936]">
                        {exp.position}
                      </h3>
                    </div>

                    <div className="flex flex-col sm:items-end gap-1.5 text-xs sm:text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-50 text-violet-700 font-semibold border border-violet-100">
                        <Calendar className="w-3.5 h-3.5" />
                        {exp.duration}
                      </span>
                      {exp.location && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                          {exp.location}
                        </span>
                      )}
                    </div>
                  </div>

                  {exp.description && (
                    <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                      {exp.description}
                    </p>
                  )}

                  {exp.responsibilities?.length > 0 && (
                    <div className="mt-5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                        Key Responsibilities
                      </h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {exp.responsibilities.map((item, rIdx) => (
                          <motion.li
                            key={rIdx}
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.35, delay: rIdx * 0.05 }}
                            className="flex items-start gap-2.5 text-sm text-slate-700 bg-slate-50/90 px-3.5 py-2.5 rounded-xl border border-slate-100"
                          >
                            <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {exp.technologies?.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                      {exp.technologies.map((tech) => (
                        <motion.span
                          key={tech}
                          whileHover={{ scale: 1.06 }}
                          className="px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100"
                        >
                          {tech}
                        </motion.span>
                      ))}
                    </div>
                  )}
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
