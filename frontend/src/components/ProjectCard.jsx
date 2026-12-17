import { motion } from 'framer-motion';
import { ExternalLink, Eye, Github, Layers, Play, Sparkles } from 'lucide-react';
import { resolveMediaUrl } from '../utils/media';

export default function ProjectCard({ project, index, onViewDetails, onWatchTeaser }) {
  const imageSrc = resolveMediaUrl(project.imageUrl);
  const videoSrc = resolveMediaUrl(project.videoUrl);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -8 }}
      className="group section-card-surface rounded-[26px] border border-indigo-100/80 hover:shadow-card-hover hover:border-indigo-300/70 transition-all duration-300 overflow-hidden flex flex-col"
    >
      {/* Inset Rounded Project Screenshot */}
      <div className="p-3 pb-0">
        <button
          type="button"
          onClick={() => onViewDetails(project)}
          className="relative w-full aspect-[16/10] rounded-2xl bg-gradient-to-br from-navy-900 to-indigo-950 overflow-hidden block text-left focus:outline-none focus:ring-2 focus:ring-indigo-500"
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

          {/* Subtle gradient sheen on hover */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1026]/50 via-transparent to-transparent opacity-40 group-hover:opacity-80 transition-opacity duration-300" />

          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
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
        </button>
      </div>

      {/* Body */}
      <div className="p-6 pt-5 flex flex-col flex-1 justify-between gap-5">
        <div className="space-y-2.5">
          <h3
            onClick={() => onViewDetails(project)}
            className="font-display text-xl font-bold text-[#131936] tracking-tight group-hover:text-indigo-600 transition-colors cursor-pointer"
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
        <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
          {project.liveUrl && (
            <motion.a
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gradient-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Live Demo</span>
            </motion.a>
          )}

          {videoSrc && (
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => (onWatchTeaser ? onWatchTeaser(project) : onViewDetails(project))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300/80 transition-colors shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-amber-700 text-amber-700" />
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </motion.a>
          )}

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => onViewDetails(project)}
            className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/70 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Details</span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
