import mongoose from 'mongoose';

const siteConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'primary',
      unique: true,
    },
    email: {
      type: String,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: 'Indore, Madhya Pradesh, India',
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: '',
    },
    yearsOfLearning: {
      type: String,
      trim: true,
      default: '',
    },
    internshipExperience: {
      type: String,
      trim: true,
      default: '5 Months',
    },
    projectsCountOverride: {
      type: String,
      trim: true,
      default: '',
    },
    technologiesCountOverride: {
      type: String,
      trim: true,
      default: '',
    },
    cvUrl: {
      type: String,
      trim: true,
      default: '',
    },
    cvData: {
      type: String,
      default: '',
      select: false,
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: 'https://portfolio-frontend-zeta-jet.vercel.app',
    },
    resumeSummary: {
      type: String,
      trim: true,
      default: '',
    },
    resumeCertificationsText: {
      type: String,
      trim: true,
      default: '',
    },
    resumeHobbiesText: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

const SiteConfig = mongoose.model('SiteConfig', siteConfigSchema);
export default SiteConfig;
