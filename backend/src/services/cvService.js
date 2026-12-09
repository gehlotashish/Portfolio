import PDFDocument from 'pdfkit';

const PAGE_MARGIN_X = 40;
const PAGE_MARGIN_TOP = 32;
const PAGE_MARGIN_BOTTOM = 28;

const COLORS = {
  accent: '#1D4ED8',
  ink: '#0F172A',
  body: '#334155',
  muted: '#64748B',
  rule: '#CBD5E1',
  link: '#1D4ED8',
};

const SOFT_SKILLS = [
  'Problem-Solving',
  'Critical Thinking',
  'Communication',
  'Teamwork',
  'Time Management',
];

const CERTIFICATIONS = [
  {
    title: 'Frontend Developer (React) Certification - HackerRank',
    date: 'Dec 2025 | hackerrank.com/certificates/iframe/85993a173035',
    url: 'https://www.hackerrank.com/certificates/iframe/85993a173035',
  },
  {
    title: 'Software Engineer Intern Certification - HackerRank',
    date: 'Dec 2024 | hackerrank.com/certificates/iframe/0ca3d77b20e3',
    url: 'https://www.hackerrank.com/certificates/iframe/0ca3d77b20e3',
  },
];

const HOBBIES = ['Editing & Designing'];
const SUMMARY =
  'B.Tech Computer Science graduate and Full Stack MERN Developer with hands-on experience building responsive, AI-integrated, and scalable web applications using React.js, JavaScript (ES6+), Node.js, Express.js, and MongoDB. Completed a 5-month Web Development Internship at WEBELEVATE Technologies, delivering clean UI architectures and production-ready web solutions.';

const RESUME_EDUCATION = [
  {
    degree: 'B.Tech - Computer Science',
    university: 'RGPV',
    institution: 'BM College Of Technology',
    duration: '2024 - 2025',
    score: '7.0',
  },
  {
    degree: 'Class XII - Science',
    university: 'MPBSE',
    institution: 'Malwa Public Higher Secondary',
    duration: '2019 - 2020',
    score: '6.5',
  },
  {
    degree: 'Class X - Science',
    university: 'CBSE',
    institution: 'Innovative International',
    duration: '2017 - 2018',
    score: '6.5',
  },
];

const formatLinkDisplay = (url = '') =>
  String(url)
    .trim()
    .replace(/^https?:\/\/(www\.)?/i, '')
    .replace(/\/+$/, '');

const parseLines = (value = '') =>
  String(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const getResumeCertifications = (config = {}) => {
  const custom = parseLines(config.resumeCertificationsText).map((line) => {
    const [title, date = '', url = ''] = line.split('|').map((part) => part.trim());
    return { title, date, url };
  });
  return custom.length ? custom : CERTIFICATIONS;
};

const getResumeHobbies = (config = {}) => {
  const custom = parseLines(config.resumeHobbiesText);
  return custom.length ? custom : HOBBIES;
};

const formatScoreLabel = (score = '') => {
  const clean = String(score).trim();
  if (!clean) return '';
  if (/cgpa|%|percentage|gpa/i.test(clean)) return clean;
  const num = Number(clean);
  if (!Number.isNaN(num) && num <= 10) {
    return `CGPA: ${num % 1 === 0 ? num.toFixed(1) : clean}`;
  }
  return `Score: ${clean}`;
};

const getEducationRank = (degree = '') => {
  const d = String(degree).toLowerCase();
  if (/b\.?\s*tech|bachelor|m\.?\s*tech|master/.test(d)) return 0;
  if (/\bxii\b|12th|higher secondary/.test(d)) return 1;
  if (/\bx\b|10th|secondary/.test(d)) return 2;
  return 3;
};

const sortEducationsForResume = (educations = []) =>
  [...educations].sort((a, b) => getEducationRank(a.degree) - getEducationRank(b.degree));

const groupSkillsForResume = (skills = []) => {
  const buckets = {
    Frontend: [],
    Backend: [],
    Database: [],
    'AI & Integrations': [],
    Tools: [],
  };

  skills.forEach((s) => {
    const cat = s.category || 'Tools';
    if (!buckets[cat]) buckets[cat] = [];
    if (s.name && !buckets[cat].includes(s.name)) {
      buckets[cat].push(s.name);
    }
  });

  if (!buckets.Tools.some((t) => t.toLowerCase() === 'jira')) {
    buckets.Tools.push('Jira');
  }

  const addIfMissing = (bucket, items) => {
    items.forEach((item) => {
      if (!buckets[bucket].some((existing) => existing.toLowerCase() === item.toLowerCase())) {
        buckets[bucket].push(item);
      }
    });
  };

  addIfMissing('Frontend', ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React.js', 'Tailwind CSS']);
  addIfMissing('Backend', ['Node.js', 'Express.js', 'REST APIs', 'JWT Authentication']);
  addIfMissing('Database', ['MongoDB', 'Mongoose']);
  addIfMissing('AI & Integrations', [
    'Generative AI Integration',
    'LLM APIs',
    'Prompt Engineering',
    'AI-Powered Assistants',
  ]);
  addIfMissing('Tools', ['Git', 'GitHub', 'VS Code', 'Postman', 'Figma', 'Jira', 'Vercel', 'Razorpay']);

  return [
    { label: 'Frontend', items: buckets.Frontend },
    { label: 'Backend & APIs', items: buckets.Backend },
    { label: 'Database', items: buckets.Database },
    { label: 'AI & Integrations', items: buckets['AI & Integrations'] },
    { label: 'Tools & Platforms', items: buckets.Tools },
    { label: 'Soft Skills', items: SOFT_SKILLS },
  ].filter((row) => row.items.length > 0);
};

const drawSectionHeader = (doc, title, contentWidth) => {
  doc.moveDown(0.42);
  doc
    .fillColor(COLORS.accent)
    .font('Helvetica-Bold')
    .fontSize(10.5)
    .text(title.toUpperCase(), PAGE_MARGIN_X, doc.y, { characterSpacing: 0.4 });
  const lineY = doc.y + 1.5;
  doc
    .moveTo(PAGE_MARGIN_X, lineY)
    .lineTo(PAGE_MARGIN_X + contentWidth, lineY)
    .strokeColor(COLORS.rule)
    .lineWidth(0.75)
    .stroke();
  doc.y = lineY + 6;
};

const drawSplitRow = (doc, leftText, rightText, contentWidth, options = {}) => {
  const {
    leftFont = 'Helvetica-Bold',
    leftSize = 9.3,
    leftColor = COLORS.ink,
    rightFont = 'Helvetica-Bold',
    rightSize = 8.8,
    rightColor = COLORS.muted,
    rightLink = '',
    leftLink = '',
    indent = 0,
  } = options;

  const startY = doc.y;
  const rightWidth = rightText
    ? doc.font(rightFont).fontSize(rightSize).widthOfString(rightText) + 4
    : 0;
  const leftWidth = contentWidth - indent - rightWidth - (rightText ? 8 : 0);

  if (rightText) {
    const rightX = PAGE_MARGIN_X + contentWidth - rightWidth + 4;
    doc
      .fillColor(rightLink ? COLORS.link : rightColor)
      .font(rightFont)
      .fontSize(rightSize)
      .text(rightText, rightX, startY, {
        width: rightWidth,
        align: 'right',
        underline: Boolean(rightLink),
        link: rightLink || undefined,
        lineBreak: false,
      });
  }

  doc
    .fillColor(leftColor)
    .font(leftFont)
    .fontSize(leftSize)
    .text(leftText, PAGE_MARGIN_X + indent, startY, {
      width: leftWidth,
      link: leftLink || undefined,
      underline: Boolean(leftLink),
    });
};

const drawBullet = (doc, text, contentWidth, options = {}) => {
  const { fontSize = 8.7, color = COLORS.body, indent = 8, lineGap = 1.3 } = options;
  const startY = doc.y;
  doc
    .fillColor(COLORS.accent)
    .font('Helvetica-Bold')
    .fontSize(fontSize)
    .text('-', PAGE_MARGIN_X + indent, startY, { lineBreak: false });

  doc
    .fillColor(color)
    .font('Helvetica')
    .fontSize(fontSize)
    .text(text, PAGE_MARGIN_X + indent + 10, startY, {
      width: contentWidth - indent - 10,
      lineGap,
    });
};

const drawInlineContactRow = (doc, items, startY) => {
  if (!items.length) return startY;
  let y = startY;

  items.forEach((item) => {
    let x = PAGE_MARGIN_X;
    const iconWidth = item.icon ? 13 : 0;
    if (item.icon) {
      doc
        .fillColor(COLORS.accent)
        .font('Helvetica-Bold')
        .fontSize(7.2)
        .text(item.icon, x, y + 0.3, { width: iconWidth, lineBreak: false });
    }
    x += iconWidth;
    const labelWidth = doc.widthOfString(item.label);
    doc.fillColor(item.url ? COLORS.link : COLORS.body).text(item.label, x, y, {
      width: labelWidth + 2,
      lineBreak: false,
      link: item.url || undefined,
      underline: Boolean(item.url),
    });
    x += labelWidth + 2;
    y += 12;
  });

  return y;
};

export const buildCvPdfBuffer = ({ config, projects, skills, experiences, educations }) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: {
        top: PAGE_MARGIN_TOP,
        bottom: PAGE_MARGIN_BOTTOM,
        left: PAGE_MARGIN_X,
        right: PAGE_MARGIN_X,
      },
      info: {
        Title: 'Ashish Gehlot - Resume',
        Author: 'Ashish Gehlot',
        Subject: 'Full Stack Developer (MERN Stack) Resume',
      },
    });

    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    try {
      const contentWidth = doc.page.width - PAGE_MARGIN_X * 2;

      // Header (no photo, clean ATS-friendly single-column layout)
      doc
        .fillColor(COLORS.accent)
        .font('Helvetica-Bold')
        .fontSize(19)
        .text('ASHISH GEHLOT', PAGE_MARGIN_X, PAGE_MARGIN_TOP);

      doc
        .fillColor(COLORS.ink)
        .font('Helvetica-Bold')
        .fontSize(9.8)
        .text('Full Stack Developer  |  MERN Stack Developer', PAGE_MARGIN_X, doc.y + 1);

      let nextY = doc.y + 5;

      const contactEmail = config?.email || 'gehlotashish5000@gmail.com';
      const contactPhone = config?.phone || '+91 62638 91490';
      const primaryContacts = [
        { icon: 'L', label: config?.location || 'Indore, Madhya Pradesh, India', url: '' },
        { icon: 'T', label: contactPhone, url: `tel:${contactPhone.replace(/\s+/g, '')}` },
        { icon: '@', label: contactEmail, url: `mailto:${contactEmail}` },
      ].filter(Boolean);

      nextY = drawInlineContactRow(doc, primaryContacts, nextY);

      const profileLinks = [
        {
          icon: 'W',
          label: formatLinkDisplay(config?.portfolioUrl || 'https://portfolio-frontend-zeta-jet.vercel.app'),
          url: config?.portfolioUrl || 'https://portfolio-frontend-zeta-jet.vercel.app',
        },
        {
          icon: 'GH',
          label: `github.com/gehlotashish`,
          url: config?.githubUrl || 'https://github.com/gehlotashish',
        },
        {
          icon: 'in',
          label: 'linkedin.com/in/ashish-gehlot-9133b6270',
          url: config?.linkedinUrl || 'https://linkedin.com/in/ashish-gehlot-9133b6270',
        },
      ].filter(Boolean);

      nextY = drawInlineContactRow(doc, profileLinks, nextY);

      const headerRuleY = nextY + 2;
      doc
        .moveTo(PAGE_MARGIN_X, headerRuleY)
        .lineTo(PAGE_MARGIN_X + contentWidth, headerRuleY)
        .strokeColor(COLORS.accent)
        .lineWidth(1.2)
        .stroke();
      doc.y = headerRuleY + 7;

      // 1. Summary
      drawSectionHeader(doc, 'Summary', contentWidth);
      doc
        .fillColor(COLORS.body)
        .font('Helvetica')
        .fontSize(8.9)
        .text(
          config?.resumeSummary || SUMMARY,
          PAGE_MARGIN_X,
          doc.y,
          { width: contentWidth, lineGap: 1.5 }
        );

      // 2. Skills
      const skillRows = groupSkillsForResume(skills);
      if (skillRows.length > 0) {
        drawSectionHeader(doc, 'Skills', contentWidth);
        skillRows.forEach((row) => {
          doc
            .fillColor(COLORS.ink)
            .font('Helvetica-Bold')
            .fontSize(8.8)
            .text(`-  ${row.label}: `, PAGE_MARGIN_X + 6, doc.y, {
              width: contentWidth - 6,
              continued: true,
            })
            .fillColor(COLORS.body)
            .font('Helvetica')
            .text(row.items.join(', '), { lineGap: 1.4 });
          doc.moveDown(0.12);
        });
      }

      // 3. Education
      const sortedEducations = sortEducationsForResume(
        educations?.length >= 3 ? educations : RESUME_EDUCATION
      );
      if (sortedEducations.length > 0) {
        drawSectionHeader(doc, 'Education', contentWidth);
        sortedEducations.forEach((edu) => {
          const degreeTitle = edu.university ? `${edu.degree} (${edu.university})` : edu.degree;
          const yearLabel = edu.duration || edu.passingYear || '';
          drawSplitRow(doc, `-  ${degreeTitle}`, yearLabel, contentWidth, {
            indent: 4,
            leftSize: 9.1,
            rightSize: 8.6,
          });

          const subParts = [edu.institution, formatScoreLabel(edu.score)].filter(Boolean);
          if (subParts.length > 0) {
            doc
              .fillColor(COLORS.body)
              .font('Helvetica')
              .fontSize(8.6)
              .text(subParts.join('   |   '), PAGE_MARGIN_X + 15, doc.y + 0.5, {
                width: contentWidth - 15,
              });
          }
          doc.moveDown(0.24);
        });
      }

      // 4. Experience
      if (experiences?.length > 0) {
        drawSectionHeader(doc, 'Experience', contentWidth);
        experiences.forEach((exp) => {
          const roleLine = `-  ${exp.position} - ${exp.company}`;
          drawSplitRow(doc, roleLine, exp.duration || '', contentWidth, {
            indent: 4,
            leftSize: 9.2,
            rightSize: 8.6,
          });

          if (exp.location) {
            doc
              .fillColor(COLORS.muted)
              .font('Helvetica-Oblique')
              .fontSize(8.4)
              .text(exp.location, PAGE_MARGIN_X + 15, doc.y + 0.5);
          }

          doc.moveDown(0.15);
          const bullets = exp.responsibilities?.length
            ? exp.responsibilities
            : [exp.description].filter(Boolean);
          bullets.slice(0, 4).forEach((item) => {
            drawBullet(doc, item, contentWidth, { indent: 14, fontSize: 8.6 });
            doc.moveDown(0.08);
          });
          doc.moveDown(0.2);
        });
      }

      // 5. Projects
      const resumeProjects = (projects || [])
        .filter((project) => !/personal portfolio/i.test(project.title || ''))
        .slice(0, 3);
      if (resumeProjects.length > 0) {
        drawSectionHeader(doc, 'Projects', contentWidth);
        resumeProjects.forEach((proj) => {
          const titleLine = proj.category
            ? `-  ${proj.title} - ${proj.category}`
            : `-  ${proj.title}`;
          const liveDisplay = proj.liveUrl ? formatLinkDisplay(proj.liveUrl) : '';

          drawSplitRow(doc, titleLine, liveDisplay, contentWidth, {
            indent: 4,
            leftSize: 9.1,
            rightSize: 8.3,
            rightFont: 'Helvetica',
            rightLink: proj.liveUrl || '',
          });

          if (proj.technologies?.length > 0) {
            doc
              .fillColor(COLORS.accent)
              .font('Helvetica-Bold')
              .fontSize(8.3)
              .text(
                `Tech Stack: ${proj.technologies.join(', ')}`,
                PAGE_MARGIN_X + 15,
                doc.y + 0.5,
                { width: contentWidth - 15 }
              );
          }

          if (proj.description) {
            drawBullet(doc, proj.description, contentWidth, { indent: 14, fontSize: 8.5 });
          }
          if (proj.features?.length > 0) {
            drawBullet(
              doc,
              `Key Features: ${proj.features.slice(0, 7).join(', ')}.`,
              contentWidth,
              { indent: 14, fontSize: 8.5 }
            );
          }
          doc.moveDown(0.28);
        });
      }

      // 6. Certifications & Achievements
      drawSectionHeader(doc, 'Certifications & Achievements', contentWidth);
      getResumeCertifications(config).forEach((cert) => {
        drawSplitRow(doc, `-  ${cert.title}`, cert.date, contentWidth, {
          indent: 4,
          leftSize: 8.9,
          leftFont: 'Helvetica-Bold',
          rightSize: 8.6,
          leftLink: cert.url,
        });
        doc.moveDown(0.15);
      });

      // 7. Hobbies
      drawSectionHeader(doc, 'Hobbies', contentWidth);
      doc
        .fillColor(COLORS.body)
        .font('Helvetica')
        .fontSize(8.7)
        .text(
          getResumeHobbies(config).map((h) => `-  ${h}`).join('      '),
          PAGE_MARGIN_X + 6,
          doc.y,
          { width: contentWidth - 6 }
        );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });

export const buildCvPdfStream = async (res, data) => {
  const pdfBuffer = await buildCvPdfBuffer(data);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="Ashish_Gehlot_CV.pdf"');
  res.setHeader('Content-Length', String(pdfBuffer.length));
  res.send(pdfBuffer);
};
