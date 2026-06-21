const PDFDocument = require('pdfkit');

// ─── Color Palette ────────────────────────────────────────────────────────────
const COLORS = {
  primary: '#4F46E5',      // Elegant Indigo
  accent: '#0EA5E9',       // Sky Blue
  dark: '#0F172A',         // Rich Navy
  mid: '#475569',          // Slate
  light: '#CBD5E1',        // Light Slate
  white: '#FFFFFF',

  success: '#059669',      // Emerald
  warning: '#64748B',      // Professional Gray
  danger: '#DC2626',       // Deep Red

  background: '#F8FAFC',
  card: '#FFFFFF',

  pageGutter: 50,
};

function ensureSpace(doc, requiredHeight = 200) {
  const remaining = doc.page.height - doc.page.margins.bottom - doc.y;
  if (remaining < requiredHeight) {
    doc.addPage();
    return true;
  }
  return false;
}

function shouldStartNewPage(doc, required = 120) {
  const remaining = doc.page.height - doc.page.margins.bottom - doc.y;
  return remaining < required;
}

function remainingSpace(doc) {
  return doc.page.height - doc.page.margins.bottom - doc.y;
}


function scoreColor(score) {
  if (score >= 85) return '#059669';
  if (score >= 70) return '#4F46E5';
  if (score >= 50) return '#64748B';
  return '#DC2626';
}

function gradeColor(grade) {
  if (!grade) return COLORS.mid;

  if (grade.startsWith('A'))
    return '#059669';

  if (grade.startsWith('B'))
    return '#4F46E5';

  if (grade.startsWith('C'))
    return '#64748B';

  return '#DC2626';
}

function drawSectionHeader(doc, title) {
  const left = COLORS.pageGutter;
  const width = doc.page.width - COLORS.pageGutter * 2;

  const currentY = doc.y;

  doc.roundedRect(
    left,
    currentY,
    width,
    30,
    6
  ).fill(COLORS.primary);

  doc.fillColor(COLORS.white)
    .fontSize(12)
    .font('Helvetica-Bold')
    .text(
      title.toUpperCase(),
      left + 14,
      currentY + 8
    );

  doc.moveDown(1.4);

  doc.fillColor(COLORS.dark)
    .font('Helvetica');
}

function drawKeyValue(doc, label, value, color) {
  doc.fillColor(COLORS.light).fontSize(9).font('Helvetica').text(label.toUpperCase());
  doc.fillColor(color || COLORS.dark).fontSize(11).font('Helvetica-Bold').text(String(value || 'N/A'));
  doc.moveDown(0.4);
}

function drawScoreBar(doc, label, score) {
  const left = COLORS.pageGutter;
  const width = doc.page.width - COLORS.pageGutter * 2;
  const labelWidth = 130;
  const scoreWidth = 60;
  const barWidth = width - labelWidth - scoreWidth - 30;
  const y = doc.y;

  doc.fillColor(COLORS.dark).fontSize(10).font('Helvetica-Bold')
    .text(label, left, y, { width: labelWidth });

  doc.rect(left + labelWidth + 10, y + 2, barWidth, 10).fill('#E5E7EB');

  doc.roundedRect(
    left + labelWidth + 10,
    y + 2,
    (barWidth * score) / 100,
    10,
    5
  ).fill(scoreColor(score));

  doc.fillColor(scoreColor(score)).fontSize(9).font('Helvetica-Bold')
    .text(`${score}/100`, left + labelWidth + barWidth + 20, y, { width: scoreWidth });

  doc.moveDown(1);
}

function addPageHeader(doc, pageW, gutter, title, subtitle) {
  doc.rect(0, 0, pageW, 60).fill(COLORS.dark);
  doc.fillColor(COLORS.white).fontSize(18).font('Helvetica-Bold').text(title, gutter, 18);
  if (subtitle) {
    doc.fillColor(COLORS.light).fontSize(9).font('Helvetica').text(subtitle, gutter, 42);
  }
  doc.moveDown(3);
}

exports.generateEvaluationPDF = (interview, res) => {
  const doc = new PDFDocument({ margin: COLORS.pageGutter, size: 'A4', bufferPages: true });
  const ev = interview.evaluation || {};
  const cats = ev.categories || {};

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="ARIA_Report_${(interview.candidateName || 'Candidate').replace(/\s+/g, '_')}.pdf"`);
  doc.pipe(res);

  const pageW = doc.page.width;
  const gutter = COLORS.pageGutter;
  const contentWidth = pageW - gutter * 2;

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE 1: Executive Summary
  // ══════════════════════════════════════════════════════════════════════════
  doc.rect(0, 0, pageW, 120).fill(COLORS.dark);

  // Badge logo
  doc.roundedRect(gutter, 22, 40, 40, 8).fill(COLORS.primary);
  doc.fillColor(COLORS.white).fontSize(20).font('Helvetica-Bold').text('A', gutter + 13, 32);

  // Wordmark
  doc.fillColor(COLORS.white).fontSize(28).font('Helvetica-Bold').text('ARIA', gutter + 55, 28);

  // Tagline & date
  doc.fillColor(COLORS.light).fontSize(11).font('Helvetica').text('AI Interview Evaluation Report', gutter + 55, 62);
  doc.fillColor(COLORS.white).fontSize(9).text(`Generated: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}`, gutter + 55, 80);

  // Candidate metadata inside banner on the right side
  doc.fillColor(COLORS.white).fontSize(12).font('Helvetica-Bold')
    .text(`${interview.candidateName || 'N/A'}`, 320, 32, { align: 'right', width: 225 });
  doc.fillColor(COLORS.light).fontSize(9).font('Helvetica')
    .text(`${interview.jobTitle || 'N/A'}`, 320, 52, { align: 'right', width: 225 });
  doc.fillColor(COLORS.light).fontSize(9).font('Helvetica')
    .text(`Duration: ${ev.interviewDuration || 'N/A'}`, 320, 68, { align: 'right', width: 225 });

  // Score hero card
  const score = ev.overallScore || 0;
  const grade = ev.grade || '-';

  doc.y = 140; // Position card below banner
  const cardWidth = 280;
  const cardHeight = 170;

  const cardX = (pageW - cardWidth) / 2;
  const cardY = doc.y;

  doc.roundedRect(
    cardX,
    cardY,
    cardWidth,
    cardHeight,
    12
  )
    .fill('#F8FAFC');

  doc.fillColor(scoreColor(score))
    .fontSize(58)
    .font('Helvetica-Bold')
    .text(
      `${score}`,
      cardX,
      cardY + 25,
      {
        width: cardWidth,
        align: 'center'
      }
    );

  doc.fillColor(COLORS.mid)
    .fontSize(14)
    .font('Helvetica')
    .text(
      '/100',
      cardX,
      cardY + 90,
      {
        width: cardWidth,
        align: 'center'
      }
    );

  doc.fillColor(gradeColor(grade))
    .fontSize(18)
    .font('Helvetica-Bold')
    .text(
      `Grade: ${grade}`,
      cardX,
      cardY + 120,
      {
        width: cardWidth,
        align: 'center'
      }
    );

  doc.fillColor(COLORS.primary)
    .fontSize(14)
    .font('Helvetica')
    .text(
      ev.recommendation || '',
      cardX,
      cardY + 145,
      {
        width: cardWidth,
        align: 'center'
      }
    );

  doc.y = cardY + cardHeight + 25;

  // Executive Summary
  drawSectionHeader(doc, 'Executive Summary');
  doc.fillColor(COLORS.dark).fontSize(10).font('Helvetica')
    .text(ev.summary || 'No summary available.', gutter, doc.y, {
      width: contentWidth,
      align: 'justify',
      lineGap: 5,
    });
  doc.moveDown(2);

  // Candidate Insights
  drawSectionHeader(doc, 'Candidate Insights');
  doc.fillColor(COLORS.dark).fontSize(10).font('Helvetica')
    .text(
      ev.candidateInsights ||
      'The candidate demonstrated practical project experience and was able to discuss implementation details clearly. Their responses showed familiarity with modern AI development workflows, backend APIs, and machine learning concepts. Confidence was generally strong throughout the interview.',
      gutter, doc.y, { width: contentWidth, align: 'justify', lineGap: 5 }
    );
  doc.moveDown(2);

  // Skill Assessment
  drawSectionHeader(doc, 'Skill Assessment');
  Object.entries(cats).forEach(([key, data]) => {
    ensureSpace(doc, 60);
    const label = catNames[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
    drawScoreBar(doc, label, data.score || 0);
    doc.fillColor(COLORS.mid).fontSize(9).font('Helvetica')
      .text(data.feedback || '', gutter + 20, doc.y, { width: contentWidth - 20, lineGap: 2 });
    doc.moveDown(0.2);
  });
  doc.moveDown(0.5);

  // Strengths
  ensureSpace(doc, 220);
  drawSectionHeader(doc, 'Strengths');
  (ev.strengths || []).forEach(s => {
    ensureSpace(doc, 60);
    const title = typeof s === 'string' ? s : (s.title || '');
    const desc = typeof s === 'object' ? (s.description || '') : '';
    doc.fillColor(COLORS.success).fontSize(10).font('Helvetica-Bold')
      .text(`✔  ${title}`, gutter, doc.y, { width: contentWidth });
    if (desc) {
      doc.fillColor(COLORS.mid).fontSize(9).font('Helvetica')
        .text(desc, gutter + 16, doc.y, { width: contentWidth - 16, lineGap: 2 });
    }
    doc.moveDown(0.5);
  });
  doc.moveDown(0.5);

  // Areas for Improvement
  ensureSpace(doc, 220);
  drawSectionHeader(doc, 'Areas for Improvement');
  (ev.areasForImprovement || []).forEach(a => {
    ensureSpace(doc, 60);
    const title = typeof a === 'string' ? a : (a.title || '');
    const desc = typeof a === 'object' ? (a.description || '') : '';
    doc.fillColor(COLORS.warning).fontSize(10).font('Helvetica-Bold')
      .text(`⚡  ${title}`, gutter, doc.y, { width: contentWidth });
    if (desc) {
      doc.fillColor(COLORS.mid).fontSize(9).font('Helvetica')
        .text(desc, gutter + 16, doc.y, { width: contentWidth - 16, lineGap: 2 });
    }
    doc.moveDown(0.5);
  });

  // ══════════════════════════════════════════════════════════════════════════
  // Hiring Decision
  // ══════════════════════════════════════════════════════════════════════════
  if (shouldStartNewPage(doc, 120)) {
    doc.addPage();
    addPageHeader(doc, pageW, gutter, 'Hiring Decision', 'Final assessment and recommendation');
  } else {
    doc.moveDown(1);
    drawSectionHeader(doc, 'Hiring Decision');
  }

  drawKeyValue(doc, 'Verdict', ev.verdict || 'CONSIDER', gradeColor(ev.grade));
  drawKeyValue(doc, 'Recommendation', ev.recommendation || 'CONSIDER', COLORS.primary);
  drawKeyValue(doc, 'Overall Score', `${score}/100`, scoreColor(score));
  doc.moveDown(0.5);

  drawSectionHeader(doc, 'Final Verdict');
  doc.fillColor(COLORS.dark).fontSize(10).font('Helvetica')
    .text(
      ev.finalVerdict ||
      'The candidate demonstrates sufficient technical competency and communication skills for further consideration. Additional growth in system design and advanced technical concepts would strengthen readiness for higher responsibility roles.',
      gutter, doc.y, { width: contentWidth, align: 'justify', lineGap: 5 }
    );
  doc.moveDown(2);

  drawSectionHeader(doc, 'Detailed Feedback');
  doc.fillColor(COLORS.dark).fontSize(10).font('Helvetica')
    .text(ev.detailedFeedback || 'See the full report for detailed feedback.', gutter, doc.y, {
      width: contentWidth, align: 'justify', lineGap: 5,
    });

  // ══════════════════════════════════════════════════════════════════════════
  // Interview Highlights (Q&A Analysis)
  // ══════════════════════════════════════════════════════════════════════════
  const qAnalysis = ev.questionAnalysis || [];
  if (qAnalysis.length > 0) {
    if (shouldStartNewPage(doc, 120)) {
      doc.addPage();
      addPageHeader(doc, pageW, gutter, 'Interview Highlights', 'Per-question performance breakdown');
    } else {
      doc.moveDown(1);
      drawSectionHeader(doc, 'Interview Highlights');
    }

    qAnalysis.forEach((q, i) => {
      ensureSpace(doc, 80);
      const qScore = q.score || 0;
      doc.rect(gutter, doc.y, contentWidth, 1).fill('#E2E8F0');
      doc.moveDown(0.5);
      doc.fillColor(COLORS.primary).fontSize(10).font('Helvetica-Bold')
        .text(`Q${i + 1}.  ${q.question || ''}`, gutter, doc.y, { width: contentWidth, lineGap: 2 });
      doc.fillColor(scoreColor(qScore * 10)).fontSize(9).font('Helvetica-Bold')
        .text(`Score: ${qScore}/10`);
      if (q.strength) {
        doc.fillColor(COLORS.success).fontSize(9).font('Helvetica')
          .text(`✔  ${q.strength}`, gutter + 10, doc.y, { width: contentWidth - 10 });
      }
      if (q.improvement) {
        doc.fillColor(COLORS.warning).fontSize(9).font('Helvetica')
          .text(`⚡  ${q.improvement}`, gutter + 10, doc.y, { width: contentWidth - 10 });
      }
      doc.moveDown(0.8);
    });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Interview Transcript Highlights
  // ══════════════════════════════════════════════════════════════════════════
  const history = (interview.history || []).slice(-4);
  if (history.length > 0) {
    if (shouldStartNewPage(doc, 80)) {
      doc.addPage();
      addPageHeader(doc, pageW, gutter, 'Interview Highlights', 'Last 10 exchanges from the session');
    } else {
      doc.moveDown(1);
      drawSectionHeader(doc, 'Interview Transcript Highlights');
    }

    history.forEach(item => {
      ensureSpace(doc, 100);
      const isCandidate = item.role === 'candidate';
      doc.fillColor(isCandidate ? COLORS.primary : COLORS.accent)
        .fontSize(9).font('Helvetica-Bold')
        .text(item.role.toUpperCase(), gutter, doc.y);
      doc.fillColor(COLORS.dark).fontSize(9).font('Helvetica')
        .text((item.content || '').substring(0, 400), gutter, doc.y, {
          width: contentWidth, lineGap: 2,
        });
      doc.moveDown(0.7);
    });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 30-Day Learning Roadmap
  // ══════════════════════════════════════════════════════════════════════════
  const roadmap = ev.learningRoadmap || [];
  if (roadmap.length > 0 || (ev.studyRecommendations || []).length > 0) {
    if (shouldStartNewPage(doc, 120)) {
      doc.addPage();
      addPageHeader(doc, pageW, gutter, '30-Day Learning Roadmap', 'Personalized study plan based on your interview performance');
    } else {
      doc.moveDown(1);
      drawSectionHeader(doc, '30-Day Learning Roadmap');
    }

    if (roadmap.length > 0) {
      const roadmapColors = [COLORS.primary, COLORS.accent, COLORS.success, COLORS.warning];
      roadmap.forEach((item, i) => {
        ensureSpace(doc, 50);
        const blockY = doc.y;
        doc.rect(gutter, blockY, 6, 30).fill(roadmapColors[i % roadmapColors.length]);
        doc.fillColor(COLORS.dark).fontSize(11).font('Helvetica-Bold')
          .text(item, gutter + 16, blockY, { width: contentWidth - 20 });
        doc.moveDown(1.5);
      });
    }

    if ((ev.studyRecommendations || []).length > 0) {
      doc.moveDown(0.5);
      drawSectionHeader(doc, 'Study Recommendations');
      ev.studyRecommendations.forEach(r => {
        ensureSpace(doc, 30);
        doc.fillColor(COLORS.primary).fontSize(10).font('Helvetica').text(`• ${r}`, gutter, doc.y, { width: contentWidth });
        doc.moveDown(0.3);
      });
    }
  }

  // ── Footer on all pages ──────────────────────────────────────────────────
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.fillColor(COLORS.light).fontSize(8).font('Helvetica')
      .text(
        `ARIA Interview Platform  |  Confidential  |  Page ${i + 1} of ${range.count}`,
        gutter, doc.page.height - 28,
        { align: 'center', width: contentWidth }
      );
  }

  doc.end();
};
