import fs from 'node:fs';
import PDFDocument from 'pdfkit';
import type { Exam } from '../types/app.ts';
import {
  buildExamAttemptVolumeData,
  buildScoreDistribution,
  buildSubjectVolumeData,
  computeAnalyticsSummary,
  filterExamsByTimeRange,
  getRecentAttemptsLedger,
  getTimeRangeLabel,
  type AnalyticsTimeRange,
} from './analyticsLogic.ts';

const DEJAVU_REGULAR_PATH = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
const DEJAVU_BOLD_PATH = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';

const BUCKET_COLORS = ['#EF4444', '#F97316', '#F59E0B', '#3B82F6', '#10B981'];

export function normalizeAnalyticsTimeRange(raw: unknown): AnalyticsTimeRange {
  if (raw === '7d' || raw === 'month' || raw === 'year' || raw === 'all') {
    return raw;
  }
  return 'all';
}

function formatDateTimeVi(date: Date): string {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

function formatIsoVi(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return formatDateTimeVi(parsed);
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

export async function generateAnalyticsPdfBuffer(
  exams: Exam[],
  timeRange: AnalyticsTimeRange,
  now: Date = new Date(),
): Promise<Buffer> {
  const filteredExams = filterExamsByTimeRange(exams, timeRange, now);
  const summary = computeAnalyticsSummary(filteredExams);
  const examVolume = buildExamAttemptVolumeData(filteredExams);
  const subjectVolume = buildSubjectVolumeData(filteredExams);
  const distribution = buildScoreDistribution(filteredExams);
  const recentLedger = getRecentAttemptsLedger(filteredExams, 25);
  const rangeLabel = getTimeRangeLabel(timeRange);

  const hasUnicodeFont =
    fs.existsSync(DEJAVU_REGULAR_PATH) && fs.existsSync(DEJAVU_BOLD_PATH);
  const fontRegular = hasUnicodeFont ? 'DejaVuSans' : 'Helvetica';
  const fontBold = hasUnicodeFont ? 'DejaVuSans-Bold' : 'Helvetica-Bold';

  const toSafe = (txt: string) =>
    hasUnicodeFont
      ? txt
      : txt
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd')
          .replace(/Đ/g, 'D');

  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 44,
      bufferPages: true,
      info: {
        Title: toSafe(`Báo cáo Thống kê kết quả - ${rangeLabel}`),
        Author: 'FolioNote Admin Analytics',
        Subject: toSafe('Thống kê kết quả học tập và phổ điểm đề thi online'),
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', (err) => reject(err));

    if (hasUnicodeFont) {
      doc.registerFont('DejaVuSans', DEJAVU_REGULAR_PATH);
      doc.registerFont('DejaVuSans-Bold', DEJAVU_BOLD_PATH);
    }

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const margin = 44;
    const contentWidth = pageWidth - margin * 2;
    const bottomLimit = pageHeight - 56;

    const ensureSpace = (neededHeight: number) => {
      if (doc.y + neededHeight > bottomLimit) {
        doc.addPage();
        doc.y = margin;
        return true;
      }
      return false;
    };

    const drawSectionHeading = (title: string, subtitle?: string) => {
      ensureSpace(46);
      doc
        .font(fontBold)
        .fontSize(12)
        .fillColor('#0F172A')
        .text(toSafe(title), margin, doc.y);
      if (subtitle) {
        doc
          .font(fontRegular)
          .fontSize(8.5)
          .fillColor('#64748B')
          .text(toSafe(subtitle), margin, doc.y + 2);
      }
      doc.y += 8;
    };

    // ---------------- HEADER BANNER ----------------
    doc.rect(0, 0, pageWidth, 6).fill('#1D4ED8');

    doc
      .font(fontBold)
      .fontSize(8.5)
      .fillColor('#1D4ED8')
      .text(toSafe('FOLIONOTE · KHU VỰC QUẢN TRỊ VIÊN (ADMIN)'), margin, 26);

    doc
      .font(fontBold)
      .fontSize(17)
      .fillColor('#0F172A')
      .text(toSafe('Báo cáo Thống kê Kết quả Học tập'), margin, 40);

    const metaY = 66;
    doc
      .roundedRect(margin, metaY, contentWidth, 34, 6)
      .fillAndStroke('#F8FAFC', '#E2E8F0');

    doc
      .font(fontRegular)
      .fontSize(8.5)
      .fillColor('#334155')
      .text(
        toSafe(
          `Khoảng thời gian: ${rangeLabel}   |   Ngày xuất: ${formatDateTimeVi(now)}   |   Số đề thi: ${summary.totalExams} · Lượt nộp bài: ${summary.totalAttempts}`,
        ),
        margin + 12,
        metaY + 12,
        { width: contentWidth - 24 },
      );

    doc.y = metaY + 48;

    // ---------------- SECTION I: KPI CARDS ----------------
    drawSectionHeading(
      'I. Chỉ số Tổng quan (KPI)',
      `Tổng hợp kết quả các bài làm trong khoảng thời gian: ${rangeLabel}.`,
    );

    const kpiGap = 8;
    const kpiW = (contentWidth - kpiGap * 3) / 4;
    const kpiH = 62;
    const kpiY = doc.y;

    const kpiCards = [
      {
        label: 'Tổng lượt đã làm',
        value: `${summary.totalAttempts}`,
        sub: `${summary.completedExamsCount}/${summary.totalExams} đề đã có bài`,
      },
      {
        label: 'Điểm trung bình',
        value: `${summary.averageScore10} / 10`,
        sub: `${summary.averagePercentage}% câu trả lời đúng`,
      },
      {
        label: 'Tỷ lệ đạt (>= 50%)',
        value: `${summary.passRatePercentage}%`,
        sub: `Cao nhất: ${summary.highestPercentage}%`,
      },
      {
        label: 'Ngân hàng đề',
        value: `${summary.totalExams} đề`,
        sub: `${summary.unattemptedExamsCount} đề chưa có bài`,
      },
    ];

    kpiCards.forEach((card, idx) => {
      const x = margin + idx * (kpiW + kpiGap);
      doc.roundedRect(x, kpiY, kpiW, kpiH, 6).fillAndStroke('#FFFFFF', '#CBD5E1');
      doc
        .font(fontRegular)
        .fontSize(7.5)
        .fillColor('#64748B')
        .text(toSafe(card.label), x + 9, kpiY + 9, { width: kpiW - 18 });
      doc
        .font(fontBold)
        .fontSize(13.5)
        .fillColor('#0F172A')
        .text(toSafe(card.value), x + 9, kpiY + 23, { width: kpiW - 18 });
      doc
        .font(fontRegular)
        .fontSize(7)
        .fillColor('#475569')
        .text(toSafe(card.sub), x + 9, kpiY + 45, { width: kpiW - 18 });
    });

    doc.y = kpiY + kpiH + 18;

    // ---------------- SECTION II: SCORE DISTRIBUTION ----------------
    drawSectionHeading(
      'II. Phổ điểm kết quả bài thi',
      'Phân bố số lượng bài làm theo 5 khoảng điểm (thang 100% / thang 10).',
    );

    const maxBucketCount = Math.max(1, ...distribution.map((b) => b.count));
    const barLabelW = 115;
    const barRightW = 88;
    const barTrackW = contentWidth - barLabelW - barRightW - 16;

    distribution.forEach((bucket, idx) => {
      ensureSpace(22);
      const rowY = doc.y;
      doc
        .font(fontBold)
        .fontSize(8.5)
        .fillColor('#0F172A')
        .text(toSafe(`${bucket.range} (${bucket.scale10Label})`), margin, rowY + 3, {
          width: barLabelW,
        });

      const trackX = margin + barLabelW + 8;
      doc.roundedRect(trackX, rowY + 4, barTrackW, 10, 4).fill('#E2E8F0');
      if (bucket.count > 0) {
        const fillW = Math.max(8, (bucket.count / maxBucketCount) * barTrackW);
        doc
          .roundedRect(trackX, rowY + 4, fillW, 10, 4)
          .fill(BUCKET_COLORS[idx % BUCKET_COLORS.length]);
      }

      doc
        .font(fontRegular)
        .fontSize(8.5)
        .fillColor('#334155')
        .text(
          toSafe(`${bucket.count} bài (${bucket.sharePercent}%)`),
          trackX + barTrackW + 8,
          rowY + 3,
          { width: barRightW, align: 'right' },
        );

      doc.y = rowY + 20;
    });

    doc.y += 10;

    // ---------------- SECTION III: BY EXAM & BY SUBJECT ----------------
    drawSectionHeading(
      'III. Thống kê theo từng Đề thi & Môn học',
      'Số lượt nộp bài và điểm trung bình cho từng đề thi trong bộ lọc thời gian.',
    );

    const drawExamTableHeader = () => {
      const hy = doc.y;
      doc.rect(margin, hy, contentWidth, 20).fill('#F1F5F9');
      doc.font(fontBold).fontSize(8).fillColor('#334155');
      doc.text(toSafe('Tên đề thi'), margin + 8, hy + 6, { width: 225 });
      doc.text(toSafe('Môn học'), margin + 238, hy + 6, { width: 105 });
      doc.text(toSafe('Lượt làm'), margin + 348, hy + 6, { width: 52, align: 'right' });
      doc.text(toSafe('Điểm TB'), margin + 405, hy + 6, { width: 50, align: 'right' });
      doc.text(toSafe('Tỷ lệ'), margin + 458, hy + 6, { width: 42, align: 'right' });
      doc.y = hy + 20;
    };

    if (examVolume.length === 0) {
      doc
        .font(fontRegular)
        .fontSize(8.5)
        .fillColor('#64748B')
        .text(toSafe('Chưa có đề thi nào trên hệ thống.'), margin, doc.y);
      doc.y += 18;
    } else {
      drawExamTableHeader();
      examVolume.slice(0, 18).forEach((item, idx) => {
        if (ensureSpace(20)) {
          drawExamTableHeader();
        }
        const ry = doc.y;
        if (idx % 2 === 1) {
          doc.rect(margin, ry, contentWidth, 19).fill('#F8FAFC');
        }
        doc
          .moveTo(margin, ry + 19)
          .lineTo(margin + contentWidth, ry + 19)
          .lineWidth(0.5)
          .stroke('#E2E8F0');

        doc.font(fontRegular).fontSize(8).fillColor('#0F172A');
        doc.text(toSafe(truncateText(item.title, 44)), margin + 8, ry + 5, { width: 225 });
        doc.fillColor('#475569').text(toSafe(truncateText(item.subject, 20)), margin + 238, ry + 5, {
          width: 105,
        });
        doc.fillColor('#0F172A').text(`${item.attemptsCount}`, margin + 348, ry + 5, {
          width: 52,
          align: 'right',
        });
        doc.text(`${item.averageScore10}/10`, margin + 405, ry + 5, {
          width: 50,
          align: 'right',
        });
        doc.text(`${item.averagePercentage}%`, margin + 458, ry + 5, {
          width: 42,
          align: 'right',
        });
        doc.y = ry + 19;
      });
      doc.y += 14;
    }

    if (subjectVolume.length > 0) {
      ensureSpace(44);
      doc
        .font(fontBold)
        .fontSize(9.5)
        .fillColor('#0F172A')
        .text(toSafe('Tổng hợp theo Môn học'), margin, doc.y);
      doc.y += 6;

      const drawSubjectHeader = () => {
        const hy = doc.y;
        doc.rect(margin, hy, contentWidth, 19).fill('#F1F5F9');
        doc.font(fontBold).fontSize(8).fillColor('#334155');
        doc.text(toSafe('Môn học'), margin + 8, hy + 5, { width: 240 });
        doc.text(toSafe('Số đề'), margin + 255, hy + 5, { width: 65, align: 'right' });
        doc.text(toSafe('Tổng lượt'), margin + 330, hy + 5, { width: 70, align: 'right' });
        doc.text(toSafe('Điểm TB'), margin + 410, hy + 5, { width: 88, align: 'right' });
        doc.y = hy + 19;
      };

      drawSubjectHeader();
      subjectVolume.slice(0, 12).forEach((sub, idx) => {
        if (ensureSpace(19)) {
          drawSubjectHeader();
        }
        const ry = doc.y;
        if (idx % 2 === 1) {
          doc.rect(margin, ry, contentWidth, 18).fill('#F8FAFC');
        }
        doc
          .moveTo(margin, ry + 18)
          .lineTo(margin + contentWidth, ry + 18)
          .lineWidth(0.5)
          .stroke('#E2E8F0');
        doc.font(fontRegular).fontSize(8).fillColor('#0F172A');
        doc.text(toSafe(truncateText(sub.subject, 42)), margin + 8, ry + 5, { width: 240 });
        doc.text(`${sub.examCount}`, margin + 255, ry + 5, { width: 65, align: 'right' });
        doc.text(`${sub.attemptsCount}`, margin + 330, ry + 5, { width: 70, align: 'right' });
        doc.text(
          `${sub.averageScore10}/10 (${sub.averagePercentage}%)`,
          margin + 410,
          ry + 5,
          { width: 88, align: 'right' },
        );
        doc.y = ry + 18;
      });
      doc.y += 16;
    }

    // ---------------- SECTION IV: ATTEMPT LEDGER ----------------
    drawSectionHeading(
      'IV. Nhật ký lượt nộp bài gần đây',
      `Hiển thị tối đa 25 lượt nộp bài mới nhất trong khoảng thời gian: ${rangeLabel}.`,
    );

    if (recentLedger.length === 0) {
      doc
        .font(fontRegular)
        .fontSize(8.5)
        .fillColor('#64748B')
        .text(
          toSafe(`Không có lượt nộp bài nào trong khoảng thời gian "${rangeLabel}".`),
          margin,
          doc.y,
        );
    } else {
      const drawLedgerHeader = () => {
        const hy = doc.y;
        doc.rect(margin, hy, contentWidth, 20).fill('#F1F5F9');
        doc.font(fontBold).fontSize(8).fillColor('#334155');
        doc.text(toSafe('Thí sinh'), margin + 8, hy + 6, { width: 112 });
        doc.text(toSafe('Đề thi'), margin + 124, hy + 6, { width: 192 });
        doc.text(toSafe('Điểm'), margin + 320, hy + 6, { width: 52, align: 'right' });
        doc.text(toSafe('Tỷ lệ'), margin + 376, hy + 6, { width: 42, align: 'right' });
        doc.text(toSafe('Thời gian nộp'), margin + 422, hy + 6, { width: 78, align: 'right' });
        doc.y = hy + 20;
      };

      drawLedgerHeader();
      recentLedger.forEach((row, idx) => {
        if (ensureSpace(20)) {
          drawLedgerHeader();
        }
        const ry = doc.y;
        if (idx % 2 === 1) {
          doc.rect(margin, ry, contentWidth, 19).fill('#F8FAFC');
        }
        doc
          .moveTo(margin, ry + 19)
          .lineTo(margin + contentWidth, ry + 19)
          .lineWidth(0.5)
          .stroke('#E2E8F0');

        doc.font(fontRegular).fontSize(7.8).fillColor('#0F172A');
        doc.text(toSafe(truncateText(row.studentName, 22)), margin + 8, ry + 5, { width: 112 });
        doc.fillColor('#334155').text(toSafe(truncateText(row.examTitle, 38)), margin + 124, ry + 5, {
          width: 192,
        });
        doc.fillColor('#0F172A').text(`${row.score}/${row.total}`, margin + 320, ry + 5, {
          width: 52,
          align: 'right',
        });
        doc.text(`${row.percentage}%`, margin + 376, ry + 5, { width: 42, align: 'right' });
        doc.fillColor('#475569').text(formatIsoVi(row.submittedAt), margin + 422, ry + 5, {
          width: 78,
          align: 'right',
        });
        doc.y = ry + 19;
      });
    }

    // ---------------- PAGE FOOTERS ----------------
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      const footerY = pageHeight - 34;
      doc
        .moveTo(margin, footerY - 6)
        .lineTo(margin + contentWidth, footerY - 6)
        .lineWidth(0.5)
        .stroke('#E2E8F0');
      doc
        .font(fontRegular)
        .fontSize(7.5)
        .fillColor('#64748B')
        .text(
          toSafe(`FolioNote · Báo cáo Thống kê Kết quả (${rangeLabel})`),
          margin,
          footerY,
          { width: contentWidth - 80 },
        );
      doc
        .font(fontRegular)
        .fontSize(7.5)
        .fillColor('#64748B')
        .text(toSafe(`Trang ${i + 1} / ${range.count}`), margin + contentWidth - 80, footerY, {
          width: 80,
          align: 'right',
        });
    }

    doc.end();
  });
}
