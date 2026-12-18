import { useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { ExternalLink, Eye, Github, Layers, Play, Sparkles } from 'lucide-react';
import { resolveMediaUrl } from '../utils/media';

export default function ProjectCard({ project, index, onViewDetails, onWatchTeaser }) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const imageSrc = resolveMediaUrl(project.imageUrl);
  const videoSrc = resolveMediaUrl(project.videoUrl);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const spotX = useMotionValue(150);
  const spotY = useMotionValue(120);

  const springRotateX = useSpring(rotateX, { stiffness: 260, damping: 24 });
  const springRotateY = useSpring(rotateY, { stiffness: 260, damping: 24 });
  const cardGlowBg = useMotionTemplate`radial-gradient(320px circle at ${spotX}px ${spotY}px, rgba(99, 102, 241, 0.11), transparent 70%)`;

  const handleMouseMove = (e) => {
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotX.set(x);
    spotY.set(y);
    const nx = x / rect.width - 0.5;
    const ny = y / rect.height - 0.5;
    rotateX.set(-ny * 6);
    rotateY.set(nx * 6);
    if (!hovered) setHovered(true);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    setHovered(false);
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -8 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformPerspective: 950,
        rotateX: springRotateX,
        rotateY: springRotateY,
      }}
      className="relative group section-card-surface rounded-[26px] border border-indigo-100/80 hover:shadow-card-hover hover:border-indigo-300/70 transition-colors duration-300 overflow-hidden flex flex-col will-change-transform"
    >
      {/* Interactive Desktop Radial Spotlight Overlay */}
      <motion.div
        style={{ background: cardGlowBg }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="pointer-events-none absolute inset-0 z-10 hidden lg:block"
        aria-hidden="true"
      />
      {/* Inset Rounded Project Screenshot */}
      <div className="p-3 pb-0">
        <div className="relative w-full aspect-[16/10] rounded-2xl bg-gradient-to-br from-navy-900 to-indigo-950 overflow-hidden">
          <button
            type="button"
            onClick={() => onViewDetails(project)}
            className="w-full h-full block text-left focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label={`View details for ${project.title}`}
          >
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={`${project.title} screenshot`}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-indigo-200 gap-2">
                <Layers className="w-10 h-10 opacity-80" />
                <span className="text-xs font-medium tracking-wider uppercase">{project.title}</span>
              </div>
            )}
          </button>

          {/* Subtle gradient sheen on hover */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1026]/55 via-transparent to-transparent opacity-40 group-hover:opacity-80 transition-opacity duration-300" />

          <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold bg-[#0B1026]/85 backdrop-blur-md text-indigo-100 border border-white/15 truncate">
              {project.category}
            </span>
            {project.featured && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-400/95 text-slate-950 shadow-sm shrink-0">
                <Sparkles className="w-3 h-3" />
                <span>Featured</span>
              </span>
            )}
          </div>

          {videoSrc && (
            <button
              type="button"
              onClick={() => (onWatchTeaser ? onWatchTeaser(project) : onViewDetails(project))}
              aria-label={`Play ${project.title} teaser video`}
              className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#0B1026]/85 hover:bg-indigo-600 text-white backdrop-blur-md border border-white/20 shadow-md transition-colors"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-400" />
              </span>
              <Play className="w-3 h-3 fill-current" />
              <span>Teaser</span>
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5 lg:p-5 xl:p-6 pt-4 sm:pt-5 flex flex-col flex-1 justify-between gap-4 sm:gap-5">
        <div className="space-y-2.5">
          <h3
            onClick={() => onViewDetails(project)}
            className="font-display text-lg sm:text-xl font-bold text-[#131936] tracking-tight group-hover:text-indigo-600 transition-colors cursor-pointer"
          >
            {project.title}
          </h3>
          <p className="text-slate-600 text-sm leading-relaxed line-clamp-3">
            {project.description}
          </p>

          {/* Tech Tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {(project.technologies || []).map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 transition-colors group-hover:bg-indigo-100/70"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
          {project.liveUrl && (
            <motion.a
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gradient-btn inline-flex items-center justify-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-[11px] xl:text-xs font-semibold text-white shadow-sm whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>Live Demo</span>
            </motion.a>
          )}

          {videoSrc && (
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => (onWatchTeaser ? onWatchTeaser(project) : onViewDetails(project))}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-[11px] xl:text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors shadow-sm whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-indigo-600 text-indigo-600 shrink-0" />
              <span>Watch Teaser</span>
            </motion.button>
          )}

          {project.githubUrl && (
            <motion.a
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-[11px] xl:text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors whitespace-nowrap"
            >
              <Github className="w-3.5 h-3.5 shrink-0" />
              <span>GitHub</span>
            </motion.a>
          )}

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => onViewDetails(project)}
            aria-label="View Details"
            className={`${
              project.liveUrl && videoSrc && !project.githubUrl ? 'col-span-2 sm:col-span-1' : ''
            } sm:ml-auto inline-flex items-center justify-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-[11px] xl:text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200/80 transition-colors whitespace-nowrap`}
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span>Details</span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
