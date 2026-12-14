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

const syncAdminAccount = async () => {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@ashishgehlot.dev').toLowerCase().trim();
  const envPassword = process.env.ADMIN_PASSWORD;
  const adminPassword = envPassword || 'ChangeMe@2026';
  const adminName = process.env.ADMIN_NAME || 'Ashish Gehlot';
  const shouldSyncFromEnv = String(process.env.SYNC_ADMIN_FROM_ENV || '').trim().toLowerCase() === 'true';

  let existingAdmin = await Admin.findOne({ email: adminEmail }).select('+password');

  if (!existingAdmin && shouldSyncFromEnv && (await Admin.countDocuments()) === 1) {
    existingAdmin = await Admin.findOne().select('+password');
  }

  if (!existingAdmin) {
    await Admin.create({ name: adminName, email: adminEmail, password: adminPassword });
    console.log(`Seeded admin account: ${adminEmail}`);
    return;
  }

  if (!shouldSyncFromEnv) {
    return;
  }

  let modified = false;
  if (existingAdmin.email !== adminEmail) {
    existingAdmin.email = adminEmail;
    modified = true;
  }
  if (process.env.ADMIN_NAME && existingAdmin.name !== adminName) {
    existingAdmin.name = adminName;
    modified = true;
  }
  if (envPassword && !(await existingAdmin.comparePassword(envPassword))) {
    existingAdmin.password = envPassword;
    modified = true;
  }

  if (modified) {
    await existingAdmin.save();
    console.log(`Synced admin account from environment: ${adminEmail}`);
  }
};

export const seedDatabaseIfEmpty = async () => {
  await syncAdminAccount();

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany(initialProjects);
    console.log('Seeded initial featured projects (FarmWise, VyaparDesk, Personal Portfolio)');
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
        'Developed and maintained responsive web pages using HTML5, CSS3, and JavaScript (ES6+).',
        'Implemented mobile-first UI layouts and cross-browser responsive components.',
        'Updated existing webpages, resolved UI layout issues, and improved overall user experience.',
        'Collaborated with the development team on daily frontend tasks and feature enhancements.',
      ],
      technologies: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design', 'UI/UX'],
      order: 1,
    });
    console.log('Seeded internship experience at WEBELEVATE Technologies');
  }

  if ((await Education.countDocuments()) === 0) {
    await Education.create({
      degree: 'B.Tech – Computer Science',
      institution: process.env.COLLEGE_NAME || '',
      university: process.env.UNIVERSITY_NAME || '',
      passingYear: process.env.PASSING_YEAR || '',
      duration: '',
      score: '',
      description: 'Undergraduate studies focused on software engineering, data structures, databases, and web technologies.',
      order: 1,
    });
    console.log('Seeded B.Tech Computer Science education record');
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
