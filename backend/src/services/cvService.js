import PDFDocument from 'pdfkit';

export const buildCvPdfStream = (res, { config, projects, skills, experiences, educations }) => {
  const doc = new PDFDocument({ margin: 48, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="Ashish_Gehlot_CV.pdf"');

  doc.pipe(res);

  // Header
  doc.fillColor('#0B1026').fontSize(22).font('Helvetica-Bold').text('Ashish Gehlot');
  doc
    .fillColor('#5B3FF6')
    .fontSize(11)
    .font('Helvetica-Bold')
    .text('Full Stack Developer | MERN Stack Developer', { paragraphGap: 4 });

  const contactParts = [config?.location || 'Indore, Madhya Pradesh, India'];
  if (config?.email) contactParts.push(config.email);
  if (config?.phone) contactParts.push(config.phone);
  if (config?.githubUrl) contactParts.push(config.githubUrl);
  if (config?.linkedinUrl) contactParts.push(config.linkedinUrl);

  doc.fillColor('#4B5563').fontSize(9.5).font('Helvetica').text(contactParts.join('  |  '));
  doc.moveDown(0.7);
  doc.moveTo(48, doc.y).lineTo(547, doc.y).strokeColor('#E5E7EB').lineWidth(1).stroke();
  doc.moveDown(0.7);

  // Summary
  const addSectionTitle = (title) => {
    doc.fillColor('#0B1026').fontSize(12.5).font('Helvetica-Bold').text(title.toUpperCase());
    doc.moveDown(0.25);
  };

  addSectionTitle('Profile Summary');
  doc
    .fillColor('#374151')
    .fontSize(10)
    .font('Helvetica')
    .text(
      'Computer Science graduate and Full Stack Developer skilled in building modern, responsive, and scalable web applications using React.js, JavaScript (ES6+), Node.js, Express.js, and MongoDB.'
    );
  doc.moveDown(0.8);

  // Experience
  if (experiences?.length) {
    addSectionTitle('Experience');
    experiences.forEach((exp) => {
      doc
        .fillColor('#111827')
        .fontSize(10.5)
        .font('Helvetica-Bold')
        .text(`${exp.position} — ${exp.company}`);
      doc.fillColor('#6B7280').fontSize(9.5).font('Helvetica').text(exp.duration);
      if (exp.responsibilities?.length) {
        doc.moveDown(0.2);
        exp.responsibilities.forEach((item) => {
          doc.fillColor('#374151').fontSize(9.5).text(`• ${item}`, { indent: 10 });
        });
      }
      doc.moveDown(0.5);
    });
  }

  // Projects
  if (projects?.length) {
    addSectionTitle('Projects');
    projects.slice(0, 4).forEach((proj) => {
      doc
        .fillColor('#111827')
        .fontSize(10.5)
        .font('Helvetica-Bold')
        .text(`${proj.title} — ${proj.category}`);
      doc.fillColor('#374151').fontSize(9.5).font('Helvetica').text(proj.description);
      if (proj.technologies?.length) {
        doc
          .fillColor('#5B3FF6')
          .fontSize(9)
          .font('Helvetica-Bold')
          .text(`Tech Stack: ${proj.technologies.join(', ')}`);
      }
      doc.moveDown(0.5);
    });
  }

  // Skills
  if (skills?.length) {
    addSectionTitle('Technical Skills');
    const grouped = skills.reduce((acc, s) => {
      acc[s.category] = acc[s.category] || [];
      acc[s.category].push(s.name);
      return acc;
    }, {});
    Object.entries(grouped).forEach(([cat, items]) => {
      doc
        .fillColor('#111827')
        .fontSize(9.5)
        .font('Helvetica-Bold')
        .text(`${cat}: `, { continued: true })
        .font('Helvetica')
        .fillColor('#374151')
        .text(items.join(', '));
    });
    doc.moveDown(0.7);
  }

  // Education
  if (educations?.length) {
    addSectionTitle('Education');
    educations.forEach((edu) => {
      doc.fillColor('#111827').fontSize(10.5).font('Helvetica-Bold').text(edu.degree);
      const sub = [edu.institution, edu.university, edu.passingYear || edu.duration]
        .filter(Boolean)
        .join(' | ');
      if (sub) {
        doc.fillColor('#4B5563').fontSize(9.5).font('Helvetica').text(sub);
      }
      doc.moveDown(0.4);
    });
  }

  doc.end();
};
