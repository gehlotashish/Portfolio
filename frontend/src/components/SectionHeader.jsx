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
          className="inline-flex items-center px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.14em] uppercase bg-indigo-100/90 text-indigo-700 border border-indigo-200/70 mb-3"
        >
          {badge}
        </motion.span>
      )}
      <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#131936] tracking-tight">
        {title}
      </h2>
      {subtitle && <p className="mt-3 text-slate-600 text-base leading-relaxed">{subtitle}</p>}
    </motion.div>
  );
}
