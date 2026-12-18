import { motion } from 'framer-motion';

export default function SectionHeader({ badge, title, subtitle, align = 'center' }) {
  const isCenter = align === 'center';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={isCenter ? 'text-center mx-auto max-w-2xl mb-12' : 'mb-8'}
    >
      {badge && (
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.35 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-bold tracking-[0.15em] uppercase bg-white/90 text-indigo-700 border border-indigo-200/80 shadow-sm mb-3.5"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" />
          <span>{badge}</span>
        </motion.span>
      )}
      <h2 className="font-display text-3xl sm:text-[2.45rem] font-bold text-[#131936] tracking-tight leading-tight">
        {title}
      </h2>
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className={`mt-3.5 h-1 w-16 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400 ${
          isCenter ? 'mx-auto origin-center' : 'origin-left'
        }`}
      />
      {subtitle && <p className="mt-4 text-slate-600 text-base leading-relaxed">{subtitle}</p>}
    </motion.div>
  );
}
