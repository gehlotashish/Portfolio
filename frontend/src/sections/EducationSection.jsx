import { motion } from 'framer-motion';
import { Award, Building2, Calendar, GraduationCap, Landmark } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';

export default function EducationSection({ educations = [] }) {
  return (
    <section id="education" className="py-12 sm:py-16 bg-[#F6F5FF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          badge="EDUCATION"
          title="Academic Background"
          subtitle="Computer Science foundation powering my problem-solving, software architecture, and full stack development."
        />

        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden section-card-surface rounded-[30px] p-6 sm:p-10"
        >
          <div
            className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400"
            aria-hidden="true"
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Education Cards / Timeline */}
            <div className="lg:col-span-7 space-y-5">
              {educations.map((edu, idx) => (
                <motion.div
                  key={edu._id || `${edu.degree}-${idx}`}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  whileHover={{ y: -3, x: 2 }}
                  className="relative pl-12 py-5 pr-5 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/40 border border-indigo-100/70 hover:border-indigo-200 hover:shadow-md transition-all"
                >
                  <div className="absolute left-4 top-6 w-7 h-7 rounded-xl gradient-btn text-white flex items-center justify-center shadow-sm">
                    <GraduationCap className="w-4 h-4" />
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-xl font-bold text-[#131936]">
                      {edu.degree}
                    </h3>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                      {edu.institution && (
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="w-4 h-4 text-indigo-500" />
                          <span>{edu.institution}</span>
                        </span>
                      )}
                      {edu.university && (
                        <span className="inline-flex items-center gap-1.5">
                          <Landmark className="w-4 h-4 text-violet-500" />
                          <span>{edu.university}</span>
                        </span>
                      )}
                      {(edu.passingYear || edu.duration) && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-sky-500" />
                          <span>{edu.duration || `Passing Year: ${edu.passingYear}`}</span>
                        </span>
                      )}
                      {edu.score && (
                        <span className="inline-flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-emerald-500" />
                          <span>{edu.score}</span>
                        </span>
                      )}
                    </div>

                    {edu.description && (
                      <p className="text-sm text-slate-600 leading-relaxed pt-1">
                        {edu.description}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Floating 3D Graduation Cap & Books Illustration */}
            <div className="lg:col-span-5 flex justify-center">
              <motion.div
                animate={{ y: [-5, 5, -5] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ scale: 1.04 }}
                className="w-full max-w-[320px] rounded-[26px] overflow-hidden bg-gradient-to-br from-indigo-50/80 to-purple-50/80 border border-indigo-100 p-3 shadow-lg shadow-indigo-500/10"
              >
                <img
                  src="/images/education-cap.jpg"
                  alt="3D Graduation cap on stack of books"
                  loading="lazy"
                  className="w-full h-auto object-contain rounded-2xl"
                />
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
