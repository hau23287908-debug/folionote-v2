import type {
  NotebookGroupId,
  NotebookSection,
  NotebookSubject,
  NotebookTopic,
} from '../types/app';
import { buildGradesCatalog } from './catalog/gradesCatalog';
import {
  getBuiltinAttachmentsForTopic,
  getTopicTeachingGuide,
} from './catalog/helpers';
import { buildMastersCatalog } from './catalog/mastersCatalog';
import { buildOlympiadCatalog } from './catalog/olympiadCatalog';
import { buildSpecializedCatalog } from './catalog/specializedCatalog';
import { buildUniversityCatalog } from './catalog/universityCatalog';

export { getBuiltinAttachmentsForTopic, getTopicTeachingGuide };

const gradesData = buildGradesCatalog();
const specializedData = buildSpecializedCatalog();
const universityData = buildUniversityCatalog();
const olympiadData = buildOlympiadCatalog();
const mastersData = buildMastersCatalog();

export const NOTEBOOK_GROUPS: Array<{
  id: NotebookGroupId;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'grades',
    label: '1. Phổ thông (Lớp 1 – Lớp 12)',
    shortLabel: 'Lớp 1 – 12',
    description:
      'Bấm từng khối lớp → hiện toàn bộ môn học (không phải PDF trực tiếp) → bấm môn học → xem tất cả chuyên đề & gán PDF/Document.',
  },
  {
    id: 'chuyen_cap2',
    label: '2. Chuyên Cấp 2 (THCS Chuyên)',
    shortLabel: 'Chuyên Cấp 2',
    description:
      'Danh sách riêng biệt dành cho học sinh THCS chuyên và bồi dưỡng HSG Cấp 2 đầy đủ 9 môn: Toán, Tin, Văn, Anh, Lý, Hóa, Sinh, Sử, Địa.',
  },
  {
    id: 'chuyen_cap3',
    label: '3. Chuyên Cấp 3 (Quốc gia & Quốc tế)',
    shortLabel: 'Chuyên Cấp 3',
    description:
      'Danh sách riêng biệt bao gồm cả nội dung HSG Quốc gia (VMO/VOI) và Đội tuyển Olympic Quốc tế (IMO, IOI, IPhO, IChO, IBO, IGeO, IOL).',
  },
  {
    id: 'university',
    label: '4. Đại học (22 Lĩnh vực · Ngành & Môn học)',
    shortLabel: 'Đại học (Ngành & Môn)',
    description:
      'Tổ chức theo 22 lĩnh vực chuẩn Bộ GD&ĐT; liệt kê đầy đủ từng ngành nghề, chuyên ngành, môn học chuyên ngành và giáo án chi tiết.',
  },
  {
    id: 'olympiad_uni',
    label: '5. Olympic Sinh viên & Kỳ thi Quốc tế',
    shortLabel: 'Olympic SV & Quốc tế',
    description:
      'Olympic Toán SV (Bảng A & B), Putnam, IMC, Olympic Tin học SV (OLP), ICPC/ICBC, Olympic Lý-Cơ-Hóa, CTF, Kaggle AI & Robocon.',
  },
  {
    id: 'masters',
    label: '6. Thạc sĩ & Sau đại học (22 Lĩnh vực · Chuyên môn)',
    shortLabel: 'Thạc sĩ & Sau đại học',
    description:
      'Đầy đủ 22 lĩnh vực Thạc sĩ Nghiên cứu & Ứng dụng theo ngành – chuyên môn – môn học cao học, từ 1.000+ chuyên đề chuyên sâu mỗi ngành tới đề cương Luận văn.',
  },
];

export const NOTEBOOK_SECTIONS: NotebookSection[] = [
  ...gradesData.sections,
  ...specializedData.sections,
  ...universityData.sections,
  ...olympiadData.sections,
  ...mastersData.sections,
];

export const NOTEBOOK_SUBJECTS: NotebookSubject[] = [
  ...gradesData.subjects,
  ...specializedData.subjects,
  ...universityData.subjects,
  ...olympiadData.subjects,
  ...mastersData.subjects,
];

export const NOTEBOOK_BUILTIN_TOPICS: NotebookTopic[] = [
  ...gradesData.topics,
  ...specializedData.topics,
  ...universityData.topics,
  ...olympiadData.topics,
  ...mastersData.topics,
];

