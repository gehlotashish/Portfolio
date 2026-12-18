import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Image as ImageIcon,
  Loader2,
  Play,
  X,
} from 'lucide-react';
import { getYouTubeEmbedUrl, resolveMediaUrl } from '../utils/media';

export default function ProjectModal({
  project,
  initialMediaMode = 'details',
  hasPrev = false,
  hasNext = false,
  onNavigate,
  onClose,
}) {
  const imageSrc = project ? resolveMediaUrl(project.imageUrl) : '';
  const videoSrc = project ? resolveMediaUrl(project.videoUrl) : '';
  const youTubeEmbedUrl = getYouTubeEmbedUrl(videoSrc);
  const [mediaMode, setMediaMode] = useState('image');
  const [videoError, setVideoError] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  useEffect(() => {
    if (!project) return;
    const nextMode =
      initialMediaMode === 'video' && videoSrc ? 'video' : imageSrc ? 'image' : videoSrc ? 'video' : 'image';
    setVideoError(false);
    setIsBuffering(nextMode === 'video' && !youTubeEmbedUrl);
    setMediaMode(nextMode);
  }, [project, initialMediaMode, imageSrc, videoSrc, youTubeEmbedUrl]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#070B1E]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="relative w-full max-w-3xl max-h-[92vh] sm:max-h-[90vh] overflow-y-auto bg-white rounded-2xl sm:rounded-[30px] shadow-2xl border border-indigo-200/70"
            onClick={(e) => e.stopPropagation()}
          >
            {!(imageSrc || videoSrc) && (
              <motion.button
                whileHover={{ scale: 1.08, rotate: 90 }}
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 shadow-sm flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </motion.button>
            )}

            {(imageSrc || videoSrc) && (
              <div>
                {/* Dedicated unobstructed media bar above the frame */}
                <div className="bg-[#0B1026] border-b border-white/10 px-3 sm:px-5 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {videoSrc && imageSrc ? (
                      <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/10 border border-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            setVideoError(false);
                            setIsBuffering(!youTubeEmbedUrl);
                            setMediaMode('video');
                          }}
                          className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition-colors ${
                            mediaMode === 'video'
                              ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-sm'
                              : 'text-white/80 hover:text-white'
                          }`}
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Teaser Video</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsBuffering(false);
                            setMediaMode('image');
                          }}
                          className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition-colors ${
                            mediaMode === 'image'
                              ? 'bg-white text-slate-950 shadow-sm'
                              : 'text-white/80 hover:text-white'
                          }`}
                        >
                          <ImageIcon className="w-3 h-3" />
                          <span>Screenshot</span>
                        </button>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-indigo-100 truncate">
                        {videoSrc ? <Play className="w-3 h-3 fill-current" /> : <ImageIcon className="w-3 h-3" />}
                        <span className="truncate">{project.title}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 ml-auto">
                    {onNavigate && (hasPrev || hasNext) && (
                      <div className="inline-flex items-center gap-1 mr-1">
                        <button
                          type="button"
                          disabled={!hasPrev}
                          onClick={() => onNavigate(-1)}
                          aria-label="Previous project"
                          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 disabled:pointer-events-none text-white flex items-center justify-center transition-colors"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={!hasNext}
                          onClick={() => onNavigate(1)}
                          aria-label="Next project"
                          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 disabled:pointer-events-none text-white flex items-center justify-center transition-colors"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.08, rotate: 90 }}
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      onClick={onClose}
                      aria-label="Close project details"
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>

                <div className="relative aspect-[16/9] bg-slate-950 overflow-hidden">
                  {videoSrc && mediaMode === 'video' ? (
                    youTubeEmbedUrl ? (
                      <iframe
                        src={youTubeEmbedUrl}
                        title={`${project.title} teaser video`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    ) : videoError ? (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2 p-6 text-center">
                        <Play className="w-9 h-9 text-indigo-400" />
                        <p className="text-sm font-medium">Unable to play teaser video in this browser.</p>
                        <a
                          href={videoSrc}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-indigo-300 underline hover:text-indigo-200"
                        >
                          Open video directly
                        </a>
                      </div>
                    ) : (
                      <>
                        <video
                          key={videoSrc}
                          src={videoSrc}
                          poster={imageSrc || undefined}
                          controls
                          autoPlay
                          playsInline
                          preload="auto"
                          onLoadStart={() => setIsBuffering(true)}
                          onWaiting={() => setIsBuffering(true)}
                          onLoadedData={() => setIsBuffering(false)}
                          onCanPlay={() => setIsBuffering(false)}
                          onPlaying={() => setIsBuffering(false)}
                          onError={() => {
                            setIsBuffering(false);
                            setVideoError(true);
                          }}
                          className="w-full h-full object-contain bg-slate-950"
                        />
                        {isBuffering && (
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/35">
                            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0B1026]/85 text-indigo-100 text-xs font-semibold border border-white/15 shadow-lg">
                              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                              <span>Loading teaser...</span>
                            </div>
                          </div>
                        )}
                      </>
                    )
                  ) : (
                    imageSrc && (
                      <img
                        src={imageSrc}
                        alt={`${project.title} preview`}
                        className="w-full h-full object-cover"
                      />
                    )
                  )}
                </div>
              </div>
            )}

            <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
              <div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 mb-2">
                  {project.category}
                </span>
                <h3
                  id="project-modal-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-[#131936]"
                >
                  {project.title}
                </h3>
                <p className="mt-3 text-slate-600 leading-relaxed">{project.description}</p>
              </div>

              {project.features?.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3">
                    Key Features
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {project.features.map((feat, fIdx) => (
                      <motion.div
                        key={feat}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.08 + fIdx * 0.03 }}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{feat}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {project.technologies?.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3">
                    Technology Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(project.liveUrl || project.githubUrl) && (
                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gradient-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open Live Demo</span>
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200"
                    >
                      <Github className="w-4 h-4" />
                      <span>View Source Code</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
