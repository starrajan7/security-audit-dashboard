import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createSampleAuditPDF() {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let page = pdfDoc.addPage([612, 792]); // US Letter size
  const { width, height } = page.getSize();
  let yPosition = height - 50;

  // Title
  page.drawText('Security Skills Audit Report', {
    x: 50,
    y: yPosition,
    size: 24,
    font: boldFont,
    color: rgb(0, 0.3, 0.6),
  });

  yPosition -= 40;

  // Executive Summary
  page.drawText('Executive Summary', {
    x: 50,
    y: yPosition,
    size: 18,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  yPosition -= 25;

  const summary = `This security skills audit was conducted to assess the cybersecurity capabilities 
of the organization. The audit evaluated various security domains including network security, 
application security, incident response, and compliance management. Overall, the organization 
demonstrates moderate security maturity with areas requiring immediate attention.`;

  const summaryLines = wrapText(summary, 80);
  for (const line of summaryLines) {
    if (yPosition < 100) {
      page = pdfDoc.addPage([612, 792]);
      yPosition = height - 50;
    }
    page.drawText(line, {
      x: 50,
      y: yPosition,
      size: 12,
      font: font,
      color: rgb(0, 0, 0),
    });
    yPosition -= 15;
  }

  yPosition -= 20;

  // Key Findings
  if (yPosition < 200) {
    page = pdfDoc.addPage([612, 792]);
    yPosition = height - 50;
  }

  page.drawText('Key Findings', {
    x: 50,
    y: yPosition,
    size: 18,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  yPosition -= 25;

  const findings = [
    'Network security controls are well-implemented with 85% coverage',
    'Application security testing needs improvement - only 60% of applications are tested',
    'Incident response procedures are documented but require regular drills',
    'Compliance with industry standards is at 75% - needs attention',
    'Security awareness training completion rate is 90%'
  ];

  for (const finding of findings) {
    if (yPosition < 100) {
      page = pdfDoc.addPage([612, 792]);
      yPosition = height - 50;
    }
    page.drawText('• ' + finding, {
      x: 70,
      y: yPosition,
      size: 11,
      font: font,
      color: rgb(0, 0, 0),
    });
    yPosition -= 18;
  }

  yPosition -= 20;

  // Skills Assessment
  if (yPosition < 300) {
    page = pdfDoc.addPage([612, 792]);
    yPosition = height - 50;
  }

  page.drawText('Skills Assessment', {
    x: 50,
    y: yPosition,
    size: 18,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  yPosition -= 30;

  const skills = [
    { category: 'Network Security', score: 85, percentage: 85, status: 'High' },
    { category: 'Application Security', score: 60, percentage: 60, status: 'Medium' },
    { category: 'Incident Response', score: 75, percentage: 75, status: 'Medium' },
    { category: 'Compliance Management', score: 75, percentage: 75, status: 'Medium' },
    { category: 'Security Awareness', score: 90, percentage: 90, status: 'High' },
    { category: 'Risk Assessment', score: 70, percentage: 70, status: 'Medium' }
  ];

  for (const skill of skills) {
    if (yPosition < 100) {
      page = pdfDoc.addPage([612, 792]);
      yPosition = height - 50;
    }
    const text = `${skill.category}: ${skill.score}/100 (${skill.percentage}%) - ${skill.status}`;
    page.drawText(text, {
      x: 70,
      y: yPosition,
      size: 11,
      font: font,
      color: rgb(0, 0, 0),
    });
    yPosition -= 18;
  }

  yPosition -= 20;

  // Recommendations
  if (yPosition < 250) {
    page = pdfDoc.addPage([612, 792]);
    yPosition = height - 50;
  }

  page.drawText('Recommendations', {
    x: 50,
    y: yPosition,
    size: 18,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  yPosition -= 25;

  const recommendations = [
    'Implement automated security testing for all applications',
    'Conduct quarterly incident response drills',
    'Enhance compliance monitoring and reporting',
    'Expand security awareness training program',
    'Establish a dedicated security operations center'
  ];

  for (const rec of recommendations) {
    if (yPosition < 100) {
      page = pdfDoc.addPage([612, 792]);
      yPosition = height - 50;
    }
    page.drawText('• ' + rec, {
      x: 70,
      y: yPosition,
      size: 11,
      font: font,
      color: rgb(0, 0, 0),
    });
    yPosition -= 18;
  }

  yPosition -= 20;

  // Metrics
  if (yPosition < 200) {
    page = pdfDoc.addPage([612, 792]);
    yPosition = height - 50;
  }

  page.drawText('Key Metrics', {
    x: 50,
    y: yPosition,
    size: 18,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  yPosition -= 25;

  const metrics = [
    'Total Security Controls: 45',
    'Controls Implemented: 38',
    'Controls Pending: 7',
    'Overall Security Score: 76%',
    'Risk Level: Medium'
  ];

  for (const metric of metrics) {
    if (yPosition < 100) {
      page = pdfDoc.addPage([612, 792]);
      yPosition = height - 50;
    }
    page.drawText(metric, {
      x: 70,
      y: yPosition,
      size: 11,
      font: font,
      color: rgb(0, 0, 0),
    });
    yPosition -= 18;
  }

  // Save PDF
  const pdfBytes = await pdfDoc.save();
  const outputPath = path.join(__dirname, 'src', 'assets', 'sample-audit-report.pdf');
  fs.writeFileSync(outputPath, pdfBytes);
  console.log(`Sample audit PDF created at: ${outputPath}`);
  console.log(`File size: ${(pdfBytes.length / 1024).toFixed(2)} KB`);
}

function wrapText(text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine + (currentLine ? ' ' : '') + word;
    if (testLine.length <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      currentLine = word;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

createSampleAuditPDF().catch(console.error);

