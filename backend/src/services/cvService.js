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
    title: 'HackerRank – Software Engineer Intern Certification',
    date: 'Dec 2024',
  },
];

const HOBBIES = ['Playing & watching cricket', 'Editing & designing'];

const formatLinkDisplay = (url = '') =>
  String(url)
    .trim()
    .replace(/^https?:\/\/(www\.)?/i, '')
    .replace(/\/+$/, '');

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

  return [
    { label: 'Frontend', items: buckets.Frontend },
    { label: 'Backend & APIs', items: buckets.Backend },
    { label: 'Database', items: buckets.Database },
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
    });
};

const drawBullet = (doc, text, contentWidth, options = {}) => {
  const { fontSize = 8.7, color = COLORS.body, indent = 8, lineGap = 1.3 } = options;
  const startY = doc.y;
  doc
    .fillColor(COLORS.accent)
    .font('Helvetica-Bold')
    .fontSize(fontSize)
    .text('\u2022', PAGE_MARGIN_X + indent, startY, { lineBreak: false });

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
  let x = PAGE_MARGIN_X;
  const separator = '   |   ';
  doc.font('Helvetica').fontSize(8.8);
  const sepWidth = doc.widthOfString(separator);

  items.forEach((item, idx) => {
    if (idx > 0) {
      doc.fillColor(COLORS.muted).text(separator, x, startY, {
        width: sepWidth + 2,
        lineBreak: false,
      });
      x += sepWidth;
    }
    const labelWidth = doc.widthOfString(item.label);
    doc.fillColor(item.url ? COLORS.link : COLORS.body).text(item.label, x, startY, {
      width: labelWidth + 2,
      lineBreak: false,
      link: item.url || undefined,
      underline: Boolean(item.url),
    });
    x += labelWidth;
  });

  return startY + 13;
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

      const primaryContacts = [
        { label: config?.location || 'Indore, Madhya Pradesh, India', url: '' },
        config?.email ? { label: config.email, url: `mailto:${config.email}` } : null,
        config?.phone ? { label: config.phone, url: `tel:${config.phone.replace(/\s+/g, '')}` } : null,
      ].filter(Boolean);

      nextY = drawInlineContactRow(doc, primaryContacts, nextY);

      const profileLinks = [
        config?.githubUrl
          ? { label: `GitHub: ${formatLinkDisplay(config.githubUrl)}`, url: config.githubUrl }
          : null,
        config?.linkedinUrl
          ? { label: `LinkedIn: ${formatLinkDisplay(config.linkedinUrl)}`, url: config.linkedinUrl }
          : null,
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

      // 1. Objective / Summary
      drawSectionHeader(doc, 'Objective', contentWidth);
      doc
        .fillColor(COLORS.body)
        .font('Helvetica')
        .fontSize(8.9)
        .text(
          'B.Tech Computer Science graduate and Full Stack MERN Developer with hands-on experience building responsive, scalable web applications using React.js, JavaScript (ES6+), Node.js, Express.js, and MongoDB. Completed a 5-month Web Development Internship at WEBELEVATE Technologies, delivering clean UI architectures and production-ready web solutions.',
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
            .text(`\u2022  ${row.label}: `, PAGE_MARGIN_X + 6, doc.y, {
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
      const sortedEducations = sortEducationsForResume(educations);
      if (sortedEducations.length > 0) {
        drawSectionHeader(doc, 'Education', contentWidth);
        sortedEducations.forEach((edu) => {
          const degreeTitle = edu.university ? `${edu.degree} (${edu.university})` : edu.degree;
          const yearLabel = edu.duration || edu.passingYear || '';
          drawSplitRow(doc, `\u2022  ${degreeTitle}`, yearLabel, contentWidth, {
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
          const roleLine = `\u2022  ${exp.position} — ${exp.company}`;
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
      if (projects?.length > 0) {
        drawSectionHeader(doc, 'Projects', contentWidth);
        projects.slice(0, 4).forEach((proj) => {
          const titleLine = proj.category
            ? `\u2022  ${proj.title} — ${proj.category}`
            : `\u2022  ${proj.title}`;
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
      CERTIFICATIONS.forEach((cert) => {
        drawSplitRow(doc, `\u2022  ${cert.title}`, cert.date, contentWidth, {
          indent: 4,
          leftSize: 8.9,
          leftFont: 'Helvetica-Bold',
          rightSize: 8.6,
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
          HOBBIES.map((h) => `\u2022  ${h}`).join('      '),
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
