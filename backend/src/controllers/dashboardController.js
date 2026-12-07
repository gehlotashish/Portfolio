import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import ContactMessage from '../models/ContactMessage.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalProjects,
      featuredProjects,
      totalSkills,
      totalExperiences,
      totalEducations,
      totalMessages,
      unreadMessages,
      recentMessages,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ featured: true }),
      Skill.countDocuments(),
      Experience.countDocuments(),
      Education.countDocuments(),
      ContactMessage.countDocuments(),
      ContactMessage.countDocuments({ isRead: false }),
      ContactMessage.find().sort({ createdAt: -1 }).limit(5),
    ]);

    res.json({
      success: true,
      data: {
        counts: {
          totalProjects,
          featuredProjects,
          totalSkills,
          totalExperiences,
          totalEducations,
          totalMessages,
          unreadMessages,
        },
        recentMessages,
      },
    });
  } catch (error) {
    next(error);
  }
};
