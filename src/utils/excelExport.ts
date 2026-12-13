import * as XLSX from '@e965/xlsx';
import {
  formatDurationSecondsVi,
  type FilteredStudentLedgerRow,
} from './analyticsLogic';

export interface StudentExcelExportRow {
  STT: number;
  'Họ và tên': string;
  'Lớp': string;
  'Thời gian làm bài': string;
  'Điểm trắc nghiệm': number;
  'Điểm đúng/sai': number;
  'Điểm trả lời ngắn': number;
  'Điểm tự luận': number;
  'Tổng điểm': number;
  'Xếp loại': string;
}

/**
 * Neutralizes spreadsheet formula injection for untrusted text cells.
 */
export function sanitizeSpreadsheetText(value: unknown): string {
  const str = String(value ?? '').trim();
  if (!str) return '';
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function buildStudentExcelRows(
  rows: FilteredStudentLedgerRow[],
): StudentExcelExportRow[] {
  return rows.map((row, idx) => ({
    STT: idx + 1,
    'Họ và tên': sanitizeSpreadsheetText(row.studentName),
    'Lớp': sanitizeSpreadsheetText(row.studentClassName),
    'Thời gian làm bài': formatDurationSecondsVi(row.durationSeconds),
    'Điểm trắc nghiệm': row.mcScore,
    'Điểm đúng/sai': row.tfScore,
    'Điểm trả lời ngắn': row.shortScore,
    'Điểm tự luận': row.essayScore,
    'Tổng điểm': row.score10,
    'Xếp loại': row.classification,
  }));
}

export function exportStudentScoresToExcel(
  rows: FilteredStudentLedgerRow[],
  fileNamePrefix = 'folionote-bang-diem-hoc-sinh',
): void {
  const sheetRows = buildStudentExcelRows(rows);
  const worksheet = XLSX.utils.json_to_sheet(sheetRows);

  worksheet['!cols'] = [
    { wch: 6 },  // STT
    { wch: 26 }, // Họ và tên
    { wch: 12 }, // Lớp
    { wch: 20 }, // Thời gian làm bài
    { wch: 18 }, // Điểm trắc nghiệm
    { wch: 16 }, // Điểm đúng/sai
    { wch: 18 }, // Điểm trả lời ngắn
    { wch: 16 }, // Điểm tự luận
    { wch: 13 }, // Tổng điểm
    { wch: 14 }, // Xếp loại
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Bảng điểm học sinh');

  const dateStamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${fileNamePrefix}-${dateStamp}.xlsx`);
}
