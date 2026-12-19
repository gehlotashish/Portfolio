import PDFDocument from 'pdfkit';

// ~0.53 inch horizontal margin on A4 (595.28 x 841.89 pt)
const PAGE_MARGIN_X = 38;
const PAGE_MARGIN_TOP = 26;
const PAGE_MARGIN_BOTTOM = 24;

const COLORS = {
  heading: '#0F172A',
  accent: '#1E3A8A',
  body: '#1E293B',
  muted: '#475569',
  rule: '#CBD5E1',
  headerBg: '#F8FAFC',
  headerBorder: '#E2E8F0',
  link: '#1E3A8A',
};

const CERTIFICATIONS = [
  {
    title: 'Frontend Developer (React) Certification - HackerRank',
    date: 'Dec 2025',
    url: 'https://www.hackerrank.com/certificates/iframe/85993a173035',
  },
  {
    title: 'Software Engineer Intern Certification - HackerRank',
    date: 'Dec 2024',
    url: 'https://www.hackerrank.com/certificates/iframe/0ca3d77b20e3',
  },
];

const SUMMARY =
  'Full Stack MERN Developer with hands-on experience building responsive, AI-integrated web applications using React.js, JavaScript (ES6+), Node.js, Express.js, and MongoDB. Completed a 5-month Web Development Internship at WEBELEVATE Technologies, delivering clean UI architectures, RESTful APIs, and scalable full-stack solutions.';

const DEFAULT_EXPERIENCE_BULLETS = [
  'Engineered and maintained 15+ responsive web pages and reusable UI components using semantic HTML5, CSS3, and JavaScript (ES6+).',
  'Implemented mobile-first layouts and cross-browser responsive refinements, resolving 25+ UI alignment issues across desktop and mobile viewports.',
  'Refactored existing frontend views to improve visual consistency, navigation clarity, and overall user experience.',
  'Collaborated with senior developers in daily sprint workflows to ship feature enhancements and UI updates on schedule.',
];

const RESUME_PROJECTS = [
  {
    title: 'FARMWISE',
    category: 'AI-Powered Smart Agriculture Platform',
    liveUrl: 'https://farm-wise-chi.vercel.app/',
    technologies: ['React.js', 'JavaScript (ES6+)', 'Node.js', 'Express.js', 'MongoDB', 'LLM APIs'],
    description:
      'Architected a full-stack agriculture platform featuring a conversational AI Farming Assistant for crop advisory alongside dynamic crop calendars, live Mandi prices, and government scheme listings.',
    features: [
      'Implemented secure JWT authentication and a centralized Farmer Dashboard to streamline crop lifecycle tracking and daily farming workflows.',
    ],
  },
  {
    title: 'VYAPARDESK',
    category: 'AI-Enhanced Business & POS Platform',
    liveUrl: 'https://vyapardesk-frontend.vercel.app/',
    technologies: ['React.js', 'JavaScript (ES6+)', 'Node.js', 'Express.js', 'MongoDB', 'LLM APIs'],
    description:
      'Engineered a full-stack business management and POS billing platform enhanced with AI-driven sales insights and inventory forecasting for small businesses.',
    features: [
      'Built interactive Sales & Profit Analytics, supplier management, and real-time transaction and stock tracking modules.',
    ],
  },
  {
    title: 'SHOEKART',
    category: 'Full-Stack Footwear E-Commerce Platform',
    liveUrl: 'https://shoecart-ten.vercel.app/',
    technologies: ['React.js', 'Redux Toolkit', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
    description:
      'Developed a responsive e-commerce storefront featuring multi-criteria product filtering, Redux Toolkit state management, secure online payment integration, and JWT role-based access control.',
    features: [
      'Built real-time order tracking, wishlist and cart workflows, and an Admin Dashboard for inventory and fulfillment management.',
    ],
  },
];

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

const cleanSentence = (text = '') =>
  String(text || '')
    .trim()
    .replace(/\bAl\b/g, 'AI')
    .replace(/\b(Stripe|Razorpay)\s+Payment\s+(Integration|Gateway)\b/gi, 'Secure Online Payment Integration')
    .replace(/\b(Stripe|Razorpay)\s+checkout\b/gi, 'online payment checkout')
    .replace(/\b(Stripe|Razorpay)\b/gi, 'online payment')
    .replace(/\.{2,}$/g, '.');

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
    const parts = line.split('|').map((part) => part.trim());
    const title = cleanSentence(parts[0] || '');
    let date = parts[1] || '';
    let url = parts[2] || '';
    if (!url && /^https?:\/\//i.test(date)) {
      url = date;
      date = '';
    }
    return { title, date, url };
  });
  return custom.length ? custom : CERTIFICATIONS;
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

const mergeEducationsForResume = (educations = []) => {
  if (!educations?.length) return RESUME_EDUCATION;

  const list = educations.map((edu) => {
    const rank = getEducationRank(edu.degree);
    const defaultMatch = RESUME_EDUCATION.find((d) => getEducationRank(d.degree) === rank);
    if (!defaultMatch) return edu;
    return {
      ...edu,
      institution: edu.institution || defaultMatch.institution,
      university: edu.university || defaultMatch.university,
      duration: edu.duration || edu.passingYear || defaultMatch.duration,
      score: edu.score || defaultMatch.score,
    };
  });

  const existingRanks = new Set(list.map((e) => getEducationRank(e.degree)));
  RESUME_EDUCATION.forEach((fallbackEdu) => {
    if (!existingRanks.has(getEducationRank(fallbackEdu.degree))) {
      list.push(fallbackEdu);
    }
  });

  return [...list].sort((a, b) => getEducationRank(a.degree) - getEducationRank(b.degree));
};

const isGenericSeedExperience = (exp = {}) => {
  const bullets = exp.responsibilities?.length ? exp.responsibilities : [exp.description].filter(Boolean);
  if (!bullets.length) return true;
  const hasAnyMetric = bullets.some((b) => /\b\d+\+?/.test(String(b).replace(/ES6\+/gi, '')));
  if (!hasAnyMetric && /webelevate/i.test(exp.company || '')) return true;
  return bullets.every((b) => String(b || '').trim().length < 28);
};

const resolveExperienceBullets = (exp = {}) => {
  if (isGenericSeedExperience(exp)) {
    return DEFAULT_EXPERIENCE_BULLETS;
  }
  const raw = exp.responsibilities?.length ? exp.responsibilities : [exp.description].filter(Boolean);
  return raw.slice(0, 4).map(cleanSentence);
};

const normalizeTechList = (items = []) => {
  const seen = new Set();
  const out = [];

  items.forEach((raw) => {
    let cleaned = cleanSentence(raw);
    if (!cleaned || /^(stripe|razorpay|online\s*payment(\s*api)?)$/i.test(cleaned)) return;
    if (/^javascript$/i.test(cleaned)) cleaned = 'JavaScript (ES6+)';
    if (/^jwt\s*authentication$/i.test(cleaned)) cleaned = 'JWT';
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(cleaned);
    }
  });
  return out;
};

const enrichProjectForResume = (proj = {}) => {
  const key = String(proj.title || '').replace(/\s+/g, '').toUpperCase();
  const preset = RESUME_PROJECTS.find((p) => p.title.replace(/\s+/g, '').toUpperCase() === key);
  if (!preset) {
    return {
      ...proj,
      title: proj.title,
      category: cleanSentence(proj.category),
      technologies: normalizeTechList(proj.technologies || []),
      description: cleanSentence(proj.description),
      features: (proj.features || []).map(cleanSentence).filter(Boolean),
    };
  }

  const rawDesc = String(proj.description || '').trim();
  const isDefaultOrVerboseDesc =
    !rawDesc ||
    rawDesc.length > 260 ||
    /^a\s+(smart|business|modern)\s+/i.test(rawDesc) ||
    /^shoekart\s+is\s+a\s+modern/i.test(rawDesc) ||
    /^developed\s+a\s+responsive\s+e-commerce\s+website\s+with\s+product\s+listings/i.test(rawDesc);

  const mergedTech = normalizeTechList([...(proj.technologies || []), ...preset.technologies]);

  return {
    ...proj,
    title: preset.title,
    category: preset.category,
    liveUrl: proj.liveUrl || preset.liveUrl,
    technologies: mergedTech,
    description: isDefaultOrVerboseDesc ? preset.description : cleanSentence(rawDesc),
    features: isDefaultOrVerboseDesc
      ? preset.features
      : (proj.features || []).map(cleanSentence).filter(Boolean),
  };
};

const groupSkillsForResume = (skills = []) => {
  const buckets = {
    Frontend: [],
    Backend: [],
    Database: [],
    'AI Integration': [],
    Tools: [],
  };

  const addSkill = (bucket, item) => {
    const cleaned = cleanSentence(item);
    if (!cleaned || /^(stripe|razorpay|prompt\s*engineering)$/i.test(cleaned)) return;
    if (!buckets[bucket]) buckets[bucket] = [];
    if (!buckets[bucket].some((existing) => existing.toLowerCase() === cleaned.toLowerCase())) {
      buckets[bucket].push(cleaned);
    }
  };

  skills.forEach((s) => {
    const name = cleanSentence(s.name || '');
    if (!name || /^(stripe|razorpay|prompt\s*engineering)$/i.test(name)) return;
    if (/generative ai|llm/i.test(name)) {
      addSkill('AI Integration', name);
      return;
    }
    const cat = s.category === 'AI Integration' ? 'AI Integration' : s.category || 'Tools';
    addSkill(buckets[cat] ? cat : 'Tools', name);
  });

  [
    ['Frontend', ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React.js', 'Tailwind CSS', 'Redux Toolkit']],
    ['Backend', ['Node.js', 'Express.js', 'REST APIs', 'JWT Authentication']],
    ['Database', ['MongoDB', 'Mongoose']],
    ['AI Integration', ['Generative AI', 'LLM APIs', 'AI-Powered Assistants']],
    ['Tools', ['Git', 'GitHub', 'VS Code', 'Postman', 'Figma', 'Jira', 'Vercel']],
  ].forEach(([bucket, defaults]) => defaults.forEach((item) => addSkill(bucket, item)));

  // Remove bare "JavaScript" when "JavaScript (ES6+)" is already present
  if (buckets.Frontend.some((item) => /javascript\s*\(es6\+\)/i.test(item))) {
    buckets.Frontend = buckets.Frontend.filter((item) => item.toLowerCase() !== 'javascript');
  }

  return [
    { label: 'Frontend', items: buckets.Frontend },
    { label: 'Backend & APIs', items: buckets.Backend },
    { label: 'Database', items: buckets.Database },
    { label: 'AI Integration', items: buckets['AI Integration'] },
    { label: 'Tools & Platforms', items: buckets.Tools },
  ].filter((row) => row.items.length > 0);
};

// Crisp vector icons scaled cleanly into 10x10 slots
const drawVectorIcon = (doc, type, x, y) => {
  doc.save();
  if (type === 'phone') {
    doc
      .translate(x, y)
      .scale(0.41)
      .strokeColor(COLORS.accent)
      .lineWidth(1.9)
      .path(
        'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z'
      )
      .stroke();
  } else if (type === 'mail') {
    doc
      .translate(x, y)
      .scale(0.41)
      .strokeColor(COLORS.accent)
      .lineWidth(1.9)
      .path('M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z')
      .stroke()
      .path('M22 6l-10 7L2 6')
      .stroke();
  } else if (type === 'location') {
    doc
      .translate(x, y)
      .scale(0.41)
      .strokeColor(COLORS.accent)
      .lineWidth(1.9)
      .path('M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z')
      .stroke()
      .circle(12, 10, 3)
      .stroke();
  } else if (type === 'portfolio') {
    doc
      .translate(x, y)
      .scale(0.41)
      .strokeColor(COLORS.accent)
      .lineWidth(1.8)
      .circle(12, 12, 10)
      .stroke()
      .path('M2 12h20')
      .stroke()
      .path('M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z')
      .stroke();
  } else if (type === 'github') {
    doc
      .translate(x, y)
      .scale(0.41)
      .fillColor(COLORS.accent)
      .path(
        'M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z'
      )
      .fill();
  } else if (type === 'linkedin') {
    doc.roundedRect(x, y - 0.3, 10, 10, 1.8).fill(COLORS.accent);
    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(6.6)
      .text('in', x, y + 1.7, { width: 10, align: 'center', lineBreak: false });
  }
  doc.restore();
};

const drawCenteredContactRow = (doc, items, y, pageWidth) => {
  doc.font('Helvetica').fontSize(8.4);
  const iconSize = 11;
  const gapAfterIcon = 4;
  const itemGap = 15;

  const measured = items.map((item) => {
    const textWidth = doc.widthOfString(item.label);
    return {
      ...item,
      textWidth,
      totalWidth: iconSize + gapAfterIcon + textWidth,
    };
  });

  const rowWidth =
    measured.reduce((acc, cur) => acc + cur.totalWidth, 0) + itemGap * Math.max(0, measured.length - 1);
  let cursorX = (pageWidth - rowWidth) / 2;

  measured.forEach((item, idx) => {
    drawVectorIcon(doc, item.type, cursorX, y - 0.5);
    const textX = cursorX + iconSize + gapAfterIcon;
    doc
      .fillColor(item.url ? COLORS.link : COLORS.body)
      .font('Helvetica')
      .fontSize(8.4)
      .text(item.label, textX, y, {
        width: item.textWidth + 2,
        lineBreak: false,
      });
    if (item.url) {
      doc.link(textX, y - 1, item.textWidth + 2, 11, item.url);
    }
    cursorX += item.totalWidth + (idx < measured.length - 1 ? itemGap : 0);
  });
};

const drawSectionHeader = (doc, title, contentWidth, scale = 1) => {
  doc.moveDown(0.45 * scale);
  doc
    .fillColor(COLORS.accent)
    .font('Helvetica-Bold')
    .fontSize(10.6 * scale)
    .text(title.toUpperCase(), PAGE_MARGIN_X, doc.y, { characterSpacing: 0.5 });
  const lineY = doc.y + 1.6 * scale;
  doc
    .moveTo(PAGE_MARGIN_X, lineY)
    .lineTo(PAGE_MARGIN_X + contentWidth, lineY)
    .strokeColor(COLORS.rule)
    .lineWidth(0.85)
    .stroke();
  doc.y = lineY + 5.8 * scale;
};

const drawSplitRow = (doc, leftText, rightText, contentWidth, options = {}) => {
  const {
    leftFont = 'Helvetica-Bold',
    leftSize = 9.6,
    leftColor = COLORS.heading,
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
  const { fontSize = 9.15, color = COLORS.body, indent = 8, lineGap = 1.6 } = options;
  const startY = doc.y;
  doc
    .fillColor(COLORS.accent)
    .font('Helvetica-Bold')
    .fontSize(fontSize)
    .text('•', PAGE_MARGIN_X + indent, startY, { lineBreak: false });

  doc
    .fillColor(color)
    .font('Helvetica')
    .fontSize(fontSize)
    .text(text, PAGE_MARGIN_X + indent + 9, startY, {
      width: contentWidth - indent - 9,
      lineGap,
    });
};

const renderCvDocument = ({ config, projects, skills, experiences, educations }, scale = 1) =>
  new Promise((resolve, reject) => {
    const marginTop = Math.round(PAGE_MARGIN_TOP * Math.max(0.75, scale));
    const marginBottom = Math.round(PAGE_MARGIN_BOTTOM * Math.max(0.7, scale));
    const doc = new PDFDocument({
      size: 'A4',
      bufferPages: true,
      margins: {
        top: marginTop,
        bottom: marginBottom,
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
    let pageCount = 1;
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve({ buffer: Buffer.concat(chunks), pageCount }));
    doc.on('error', reject);

    try {
      const pageWidth = doc.page.width;
      const contentWidth = pageWidth - PAGE_MARGIN_X * 2;
      const bodyScale = Math.max(0.86, scale);

      // Subtle executive header card tint
      const headerTop = marginTop - 6;
      const headerHeight = 78;
      doc
        .roundedRect(PAGE_MARGIN_X, headerTop, contentWidth, headerHeight, 6)
        .fillAndStroke(COLORS.headerBg, COLORS.headerBorder);

      doc
        .fillColor(COLORS.heading)
        .font('Helvetica-Bold')
        .fontSize(21)
        .text('ASHISH GEHLOT', PAGE_MARGIN_X, headerTop + 9, {
          width: contentWidth,
          align: 'center',
        });

      doc
        .fillColor(COLORS.accent)
        .font('Helvetica-Bold')
        .fontSize(10.5)
        .text('Full Stack Developer | MERN Stack Developer', PAGE_MARGIN_X, headerTop + 33, {
          width: contentWidth,
          align: 'center',
        });

      const contactEmail = config?.email || 'gehlotashish5000@gmail.com';
      const contactPhone = config?.phone || '+91 62638 91490';
      const contactLocation = config?.location
        ? config.location.replace('Madhya Pradesh', 'MP')
        : 'Indore, MP, India';
      const portfolioHref = config?.portfolioUrl || 'https://portfolio-frontend-zeta-jet.vercel.app/';
      const githubHref = config?.githubUrl || 'https://github.com/gehlotashish';
      const linkedinHref =
        config?.linkedinUrl || 'https://linkedin.com/in/ashish-gehlot-9133b6270';

      drawCenteredContactRow(
        doc,
        [
          { type: 'phone', label: contactPhone, url: `tel:${contactPhone.replace(/\s+/g, '')}` },
          { type: 'mail', label: contactEmail, url: `mailto:${contactEmail}` },
          { type: 'location', label: contactLocation },
        ],
        headerTop + 49,
        pageWidth
      );

      drawCenteredContactRow(
        doc,
        [
          { type: 'portfolio', label: formatLinkDisplay(portfolioHref), url: portfolioHref },
          { type: 'github', label: formatLinkDisplay(githubHref), url: githubHref },
          { type: 'linkedin', label: formatLinkDisplay(linkedinHref), url: linkedinHref },
        ],
        headerTop + 62,
        pageWidth
      );

      const headerRuleY = headerTop + headerHeight + 3;
      doc
        .moveTo(PAGE_MARGIN_X, headerRuleY)
        .lineTo(PAGE_MARGIN_X + contentWidth, headerRuleY)
        .strokeColor(COLORS.accent)
        .lineWidth(1.25)
        .stroke();
      doc.y = headerRuleY + 4 * scale;

      // 1. Summary
      drawSectionHeader(doc, 'Summary', contentWidth, scale);
      doc
        .fillColor(COLORS.body)
        .font('Helvetica')
        .fontSize(9.25 * bodyScale)
        .text(cleanSentence(config?.resumeSummary) || SUMMARY, PAGE_MARGIN_X, doc.y, {
          width: contentWidth,
          lineGap: 1.5 * scale,
        });

      // 2. Skills (no standalone Soft Skills block, no Stripe/Razorpay)
      const skillRows = groupSkillsForResume(skills);
      if (skillRows.length > 0) {
        drawSectionHeader(doc, 'Skills', contentWidth, scale);
        skillRows.forEach((row) => {
          doc
            .fillColor(COLORS.heading)
            .font('Helvetica-Bold')
            .fontSize(9.1 * bodyScale)
            .text(`${row.label}: `, PAGE_MARGIN_X + 4, doc.y, {
              width: contentWidth - 4,
              continued: true,
            })
            .fillColor(COLORS.body)
            .font('Helvetica')
            .text(row.items.join(', '), { lineGap: 1.45 * scale });
          doc.moveDown(0.14 * scale);
        });
      }

      // 3. Experience
      if (experiences?.length > 0) {
        drawSectionHeader(doc, 'Experience', contentWidth, scale);
        experiences.slice(0, 2).forEach((exp) => {
          const roleLine = `${exp.position} - ${exp.company}`;
          drawSplitRow(doc, roleLine, exp.duration || '', contentWidth, {
            indent: 4,
            leftSize: 9.45 * bodyScale,
            rightSize: 8.7 * bodyScale,
          });

          if (exp.location) {
            doc
              .fillColor(COLORS.muted)
              .font('Helvetica-Oblique')
              .fontSize(8.5 * bodyScale)
              .text(exp.location, PAGE_MARGIN_X + 4, doc.y + 0.5);
          }

          doc.moveDown(0.14 * scale);
          resolveExperienceBullets(exp).forEach((item) => {
            drawBullet(doc, item, contentWidth, {
              indent: 10,
              fontSize: 9.0 * bodyScale,
              lineGap: 1.4 * scale,
            });
            doc.moveDown(0.1 * scale);
          });
          doc.moveDown(0.14 * scale);
        });
      }

      // 4. Projects (top 3 featured/ordered projects)
      const activeProjects = (projects?.length > 0 ? projects.slice(0, 3) : RESUME_PROJECTS).map(
        enrichProjectForResume
      );
      if (activeProjects.length > 0) {
        drawSectionHeader(doc, 'Projects', contentWidth, scale);
        activeProjects.forEach((proj) => {
          const titleLine = proj.category ? `${proj.title} - ${proj.category}` : proj.title;
          const liveDisplay = proj.liveUrl ? 'Live Demo' : '';

          drawSplitRow(doc, titleLine, liveDisplay, contentWidth, {
            indent: 4,
            leftSize: 9.35 * bodyScale,
            rightSize: 8.6 * bodyScale,
            rightFont: 'Helvetica-Bold',
            rightLink: proj.liveUrl || '',
          });

          if (proj.technologies?.length > 0) {
            doc
              .fillColor(COLORS.accent)
              .font('Helvetica-Bold')
              .fontSize(8.6 * bodyScale)
              .text(`Tech Stack: ${proj.technologies.join(', ')}`, PAGE_MARGIN_X + 10, doc.y + 0.5, {
                width: contentWidth - 10,
              });
            doc.moveDown(0.06 * scale);
          }

          if (proj.description) {
            drawBullet(doc, proj.description, contentWidth, {
              indent: 10,
              fontSize: 8.9 * bodyScale,
              lineGap: 1.4 * scale,
            });
            doc.moveDown(0.06 * scale);
          }
          if (proj.features?.length > 0) {
            const featureLine =
              proj.features.length === 1
                ? proj.features[0]
                : `Key Features: ${proj.features.slice(0, 5).join(', ')}.`;
            drawBullet(doc, cleanSentence(featureLine), contentWidth, {
              indent: 10,
              fontSize: 8.9 * bodyScale,
              lineGap: 1.4 * scale,
            });
          }
          doc.moveDown(0.22 * scale);
        });
      }

      // 5. Education (ensures B.Tech CGPA 7.0, Class XII, Class X are complete)
      const sortedEducations = mergeEducationsForResume(educations);
      if (sortedEducations.length > 0) {
        drawSectionHeader(doc, 'Education', contentWidth, scale);
        sortedEducations.forEach((edu) => {
          const degreeTitle = edu.university ? `${edu.degree} (${edu.university})` : edu.degree;
          const yearLabel = edu.duration || edu.passingYear || '';
          drawSplitRow(doc, degreeTitle, yearLabel, contentWidth, {
            indent: 4,
            leftSize: 9.25 * bodyScale,
            rightSize: 8.7 * bodyScale,
          });

          const subParts = [edu.institution, formatScoreLabel(edu.score)].filter(Boolean);
          if (subParts.length > 0) {
            doc
              .fillColor(COLORS.muted)
              .font('Helvetica')
              .fontSize(8.7 * bodyScale)
              .text(subParts.join('   |   '), PAGE_MARGIN_X + 10, doc.y + 0.3, {
                width: contentWidth - 10,
              });
          }
          doc.moveDown(0.18 * scale);
        });
      }

      // 6. Certifications & Achievements
      drawSectionHeader(doc, 'Certifications & Achievements', contentWidth, scale);
      getResumeCertifications(config).forEach((cert) => {
        const rowY = doc.y;
        const dateText = cert.date ? String(cert.date).trim() : '';
        const linkText = cert.url ? 'View Certificate' : '';
        const sepText = linkText && dateText ? '  |  ' : '';

        const rightSize = 8.55 * bodyScale;
        const titleSize = 9.05 * bodyScale;

        const dateW = dateText ? doc.font('Helvetica-Bold').fontSize(rightSize).widthOfString(dateText) : 0;
        const sepW = sepText ? doc.font('Helvetica').fontSize(rightSize).widthOfString(sepText) : 0;
        const linkW = linkText ? doc.font('Helvetica-Bold').fontSize(rightSize).widthOfString(linkText) : 0;
        const totalRightW = linkW + sepW + dateW;
        const rightStartX = PAGE_MARGIN_X + contentWidth - totalRightW;
        const leftWidth = Math.max(140, contentWidth - 4 - totalRightW - 10);

        if (linkText) {
          doc
            .fillColor(COLORS.link)
            .font('Helvetica-Bold')
            .fontSize(rightSize)
            .text(linkText, rightStartX, rowY, {
              width: linkW + 2,
              underline: true,
              link: cert.url,
              lineBreak: false,
            });
        }
        if (sepText) {
          doc
            .fillColor(COLORS.muted)
            .font('Helvetica')
            .fontSize(rightSize)
            .text(sepText, rightStartX + linkW, rowY, {
              width: sepW + 2,
              lineBreak: false,
            });
        }
        if (dateText) {
          doc
            .fillColor(COLORS.muted)
            .font('Helvetica-Bold')
            .fontSize(rightSize)
            .text(dateText, rightStartX + linkW + sepW, rowY, {
              width: dateW + 4,
              lineBreak: false,
            });
        }

        doc
          .fillColor(COLORS.heading)
          .font('Helvetica-Bold')
          .fontSize(titleSize)
          .text(cert.title, PAGE_MARGIN_X + 4, rowY, {
            width: leftWidth,
          });
        doc.moveDown(0.16 * scale);
      });

      pageCount = doc.bufferedPageRange().count;
      doc.end();
    } catch (error) {
      reject(error);
    }
  });

export const buildCvPdfBuffer = async (data) => {
  for (const scale of [1.0, 0.92, 0.84, 0.76]) {
    const result = await renderCvDocument(data, scale);
    if (result.pageCount === 1 || scale === 0.76) {
      return result.buffer;
    }
  }
  const fallback = await renderCvDocument(data, 0.76);
  return fallback.buffer;
};

export const buildCvPdfStream = async (res, data, { inline = false } = {}) => {
  const pdfBuffer = await buildCvPdfBuffer(data);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${inline ? 'inline' : 'attachment'}; filename="Ashish_Gehlot_CV.pdf"`
  );
  res.setHeader('Content-Length', String(pdfBuffer.length));
  res.send(pdfBuffer);
};
