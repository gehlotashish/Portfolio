import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import SiteConfig from '../models/SiteConfig.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const initialProjects = [
  {
    title: 'FARMWISE',
    category: 'Smart Agriculture Management Platform',
    description:
      'A smart agriculture platform designed to help farmers manage crops, farming activities and agricultural decisions.',
    technologies: ['React.js', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB'],
    features: [
      'Farmer Dashboard',
      'Crop Management',
      'Crop Calendar',
      'Mandi Prices',
      'Government Schemes',
      'AI Assistant',
      'Authentication',
    ],
    imageUrl: '/images/project-farmwise.jpg',
    videoUrl: '/videos/farmwise-teaser.mp4',
    liveUrl: 'https://farm-wise-chi.vercel.app/',
    githubUrl: '',
    featured: true,
    order: 1,
  },
  {
    title: 'VYAPARDESK',
    category: 'Business Management Platform',
    description:
      'A business management platform designed for small businesses to manage sales, inventory, suppliers and business performance.',
    technologies: ['React.js', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB'],
    features: [
      'Business Dashboard',
      'Sales Management',
      'POS System',
      'Inventory Management',
      'Supplier Management',
      'Sales & Profit Analytics',
      'Transaction Management',
    ],
    imageUrl: '/images/project-vyapardesk.jpg',
    videoUrl: '/videos/vyapardesk-teaser.mp4',
    liveUrl: 'https://vyapardesk-frontend.vercel.app/',
    githubUrl: '',
    featured: true,
    order: 2,
  },
  {
    title: 'SHOE KART',
    category: 'E-Commerce Website',
    description:
      'Developed a responsive e-commerce website with product listings, category filters, shopping cart, user authentication, and secure payment gateway integration.',
    technologies: ['React.js', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB'],
    features: [
      'User Authentication',
      'Product Listing',
      'Advanced Search & Filters',
      'Shopping Cart',
      'Wishlist',
      'Razorpay Payment Integration',
      'Order Tracking',
      'Admin Dashboard',
    ],
    imageUrl: '/images/project-portfolio.jpg',
    videoUrl: '/videos/shoekart-teaser.mp4',
    liveUrl: 'https://shoecart-ten.vercel.app/',
    githubUrl: '',
    featured: true,
    order: 3,
  },
  {
    title: 'PERSONAL PORTFOLIO',
    category: 'Full Stack Developer Portfolio',
    description:
      'A modern personal portfolio to showcase my technical skills, projects and professional experience.',
    technologies: ['React.js', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB'],
    features: [
      'Dynamic Projects',
      'Skills Showcase',
      'Contact Form',
      'Admin Dashboard',
      'Responsive Design',
    ],
    imageUrl: '/images/project-portfolio.jpg',
    liveUrl: '',
    githubUrl: '',
    featured: false,
    order: 4,
  },
];

const initialSkills = [
  { name: 'HTML5', category: 'Frontend', iconKey: 'html5', accentColor: '#E34F26', order: 1 },
  { name: 'CSS3', category: 'Frontend', iconKey: 'css3', accentColor: '#1572B6', order: 2 },
  { name: 'JavaScript', category: 'Frontend', iconKey: 'javascript', accentColor: '#F7DF1E', order: 3 },
  { name: 'React.js', category: 'Frontend', iconKey: 'react', accentColor: '#61DAFB', order: 4 },
  { name: 'Tailwind CSS', category: 'Frontend', iconKey: 'tailwind', accentColor: '#38BDF8', order: 5 },
  { name: 'Node.js', category: 'Backend', iconKey: 'nodejs', accentColor: '#339933', order: 6 },
  { name: 'Express.js', category: 'Backend', iconKey: 'express', accentColor: '#1E293B', order: 7 },
  { name: 'REST APIs', category: 'Backend', iconKey: 'restapi', accentColor: '#6366F1', order: 8 },
  { name: 'MongoDB', category: 'Database', iconKey: 'mongodb', accentColor: '#47A248', order: 9 },
  { name: 'Mongoose', category: 'Database', iconKey: 'mongoose', accentColor: '#880000', order: 10 },
  { name: 'Git', category: 'Tools', iconKey: 'git', accentColor: '#F05032', order: 11 },
  { name: 'GitHub', category: 'Tools', iconKey: 'github', accentColor: '#181717', order: 12 },
  { name: 'VS Code', category: 'Tools', iconKey: 'vscode', accentColor: '#007ACC', order: 13 },
  { name: 'Postman', category: 'Tools', iconKey: 'postman', accentColor: '#FF6C37', order: 14 },
  { name: 'Figma', category: 'Tools', iconKey: 'figma', accentColor: '#F24E1E', order: 15 },
];

export const seedDatabaseIfEmpty = async () => {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@ashishgehlot.dev').toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe@2026';
  const adminName = process.env.ADMIN_NAME || 'Ashish Gehlot';

  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await Admin.create({ name: adminName, email: adminEmail, password: adminPassword });
    console.log(`Seeded admin account: ${adminEmail}`);
  }

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany(initialProjects);
    console.log('Seeded initial featured projects (FarmWise, VyaparDesk, Personal Portfolio)');
  } else {
    // Backfill default teaser video URLs only when the field has never been set
    const teaserBackfills = [
      { title: /^farm\s*wise$/i, videoUrl: '/videos/farmwise-teaser.mp4' },
      { title: /^vyapar\s*desk$/i, videoUrl: '/videos/vyapardesk-teaser.mp4' },
      { title: /^shoe\s*[kc]art$/i, videoUrl: '/videos/shoekart-teaser.mp4' },
    ];
    for (const item of teaserBackfills) {
      await Project.updateMany(
        { title: item.title, videoUrl: { $exists: false } },
        { $set: { videoUrl: item.videoUrl } }
      );
    }
  }

  if ((await Skill.countDocuments()) === 0) {
    await Skill.insertMany(initialSkills);
    console.log('Seeded 15 core technologies');
  }

  if ((await Experience.countDocuments()) === 0) {
    await Experience.create({
      company: 'WEBELEVATE Technologies',
      position: 'Web Development Intern',
      duration: 'June 2025 – October 2025',
      location: 'Indore, Madhya Pradesh, India',
      description:
        'Contributed to building responsive web interfaces and enhancing overall layout quality and user experience.',
      responsibilities: [
        'Engineered and maintained 15+ responsive web pages and reusable UI components using semantic HTML5, CSS3, and JavaScript (ES6+).',
        'Implemented mobile-first layouts and cross-browser responsive refinements, resolving 25+ UI alignment issues across desktop and mobile viewports.',
        'Refactored existing frontend views to improve visual consistency, navigation clarity, and overall user experience.',
        'Collaborated with senior developers in daily sprint workflows to ship feature enhancements and UI updates on schedule.',
      ],
      technologies: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design', 'UI/UX'],
      order: 1,
    });
    console.log('Seeded internship experience at WEBELEVATE Technologies');
  }

  if ((await Education.countDocuments()) === 0) {
    await Education.insertMany([
      {
        degree: 'B.Tech – Computer Science',
        institution: process.env.COLLEGE_NAME || 'BM College Of Technology',
        university: process.env.UNIVERSITY_NAME || 'RGPV',
        passingYear: process.env.PASSING_YEAR || '2024-25',
        duration: '2024 - 2025',
        score: '7.0',
        description:
          'Undergraduate studies focused on software engineering, data structures, databases, and web technologies.',
        order: 1,
      },
      {
        degree: 'Class XII – Science',
        institution: 'Malwa Public Higher Secondary',
        university: 'MPBSE',
        passingYear: '2020',
        duration: '2019 - 2020',
        score: '6.5',
        order: 2,
      },
      {
        degree: 'Class X – Science',
        institution: 'Innovative International',
        university: 'CBSE',
        passingYear: '2018',
        duration: '2017 - 2018',
        score: '6.5',
        order: 3,
      },
    ]);
    console.log('Seeded education records (B.Tech, Class XII, Class X)');
  }

  const existingConfig = await SiteConfig.findOne({ key: 'primary' });
  if (!existingConfig) {
    await SiteConfig.create({
      key: 'primary',
      email: process.env.CONTACT_EMAIL || '',
      phone: process.env.CONTACT_PHONE || '',
      location: 'Indore, Madhya Pradesh, India',
      githubUrl: process.env.GITHUB_URL || '',
      linkedinUrl: process.env.LINKEDIN_URL || '',
      yearsOfLearning: process.env.YEARS_OF_LEARNING || '',
      internshipExperience: '5 Months',
    });
    console.log('Seeded site configuration');
  }
};

// Allow standalone CLI execution: `npm run seed`
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  connectDB()
    .then(async () => {
      await seedDatabaseIfEmpty();
      console.log('Database seeding complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
