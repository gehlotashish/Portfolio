import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import ProjectCard from '../components/ProjectCard';
import ProjectModal from '../components/ProjectModal';

export default function ProjectsSection({ projects = [] }) {
  const [modalState, setModalState] = useState({ project: null, mode: 'details' });
  const [showAll, setShowAll] = useState(false);

  const featuredList = projects.filter((p) => p.featured);
  const defaultFeatured = (featuredList.length >= 3 ? featuredList : projects).slice(0, 3);
  const displayProjects = showAll ? projects : defaultFeatured;
  const hasMoreProjects = projects.length > 3;

  const activeIndex = modalState.project
    ? displayProjects.findIndex(
        (p) =>
          (p._id && modalState.project._id && p._id === modalState.project._id) ||
          p.title === modalState.project.title
      )
    : -1;

  const handleNavigateModal = (delta) => {
    if (activeIndex < 0) return;
    const nextProject = displayProjects[activeIndex + delta];
    if (!nextProject) return;
    setModalState((prev) => ({
      project: nextProject,
      mode: prev.mode === 'video' && nextProject.videoUrl ? 'video' : 'details',
    }));
  };

  return (
    <section id="projects" className="py-12 sm:py-16 bg-[#F6F5FF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          badge="FEATURED PROJECTS"
          title="Some of My Recent Work"
          subtitle="Full stack web applications built with the MERN stack, focusing on real-world workflows, clean UI, and scalable architecture."
        />

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {displayProjects.map((project, index) => (
            <ProjectCard
              key={project._id || project.title}
              project={project}
              index={index}
              onViewDetails={(proj) => setModalState({ project: proj, mode: 'details' })}
              onWatchTeaser={(proj) => setModalState({ project: proj, mode: 'video' })}
            />
          ))}
        </motion.div>

        {hasMoreProjects && (
          <div className="mt-8 flex justify-center">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-sm font-semibold shadow-sm transition-colors"
            >
              <span>{showAll ? 'Show Featured 3 Projects' : `View All ${projects.length} Projects`}</span>
              {showAll ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </motion.button>
          </div>
        )}
      </div>

      <ProjectModal
        project={modalState.project}
        initialMediaMode={modalState.mode}
        hasPrev={activeIndex > 0}
        hasNext={activeIndex >= 0 && activeIndex < displayProjects.length - 1}
        onNavigate={handleNavigateModal}
        onClose={() => setModalState({ project: null, mode: 'details' })}
      />
    </section>
  );
}
