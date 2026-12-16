import type { StageId } from '../../types/app';

export interface RoadmapSubNode {
  id: string;
  stage: StageId;
  code: string;
  title: string;
  subtitle: string;
  isCoreExam?: boolean;
  xpReward: number;
}

export interface RoadmapStageConfig {
  id: StageId;
  stageNumber: number;
  title: string;
  subtitle: string;
  examWeight: string;
  accentHex: string;
  bgSoft: string;
  borderSoft: string;
  textAccent: string;
  badgeBg: string;
  nodes: RoadmapSubNode[];
  chestAfter?: {
    id: string;
    title: string;
    subtitle: string;
    xpReward: number;
  };
}

export const ROADMAP_STAGES: RoadmapStageConfig[] = [
  {
    id: 'vocab',
    stageNumber: 1,
    title: 'Chặng 1: Từ vựng Học thuật',
    subtitle: 'Units 1–6 • Trọng tâm KTHP Units 2, 4, 6 & Sổ từ cá nhân',
    examWeight: 'Part 2 KTHP',
    accentHex: '#6366F1',
    bgSoft: 'bg-indigo-50/90',
    borderSoft: 'border-indigo-200',
    textAccent: 'text-indigo-600',
    badgeBg: 'bg-indigo-600',
    nodes: [
      {
        id: 'vocab-u1',
        stage: 'vocab',
        code: 'U1',
        title: 'Unit 1 Vocabulary',
        subtitle: 'Nền tảng thuật ngữ học thuật U1',
        xpReward: 50,
      },
      {
        id: 'vocab-u2',
        stage: 'vocab',
        code: 'U2 ★',
        title: 'Unit 2 Core Vocab',
        subtitle: 'HCI • Tương tác Người-Máy (Trọng tâm KTHP)',
        isCoreExam: true,
        xpReward: 60,
      },
      {
        id: 'vocab-u3',
        stage: 'vocab',
        code: 'U3',
        title: 'Unit 3 Vocabulary',
        subtitle: 'Thuật ngữ đọc hiểu & nghị luận U3',
        xpReward: 50,
      },
      {
        id: 'vocab-u4',
        stage: 'vocab',
        code: 'U4 ★',
        title: 'Unit 4 Core Vocab',
        subtitle: 'Architecture • Kiến trúc (Trọng tâm KTHP)',
        isCoreExam: true,
        xpReward: 60,
      },
      {
        id: 'vocab-u5',
        stage: 'vocab',
        code: 'U5',
        title: 'Unit 5 Vocabulary',
        subtitle: 'Từ vựng chuyên ngành & học thuật U5',
        xpReward: 50,
      },
      {
        id: 'vocab-u6',
        stage: 'vocab',
        code: 'U6 ★',
        title: 'Unit 6 Core Vocab',
        subtitle: 'IT Project Management (Trọng tâm KTHP)',
        isCoreExam: true,
        xpReward: 60,
      },
      {
        id: 'vocab-wordbook',
        stage: 'vocab',
        code: 'MY',
        title: 'Từ vựng của tôi',
        subtitle: 'Ôn tập sổ từ đã bôi đen & hay sai',
        xpReward: 40,
      },
    ],
    chestAfter: {
      id: 'chest-1',
      title: 'Rương Kho Báu Chặng 1',
      subtitle: 'Thưởng cột mốc Từ vựng CTD2',
      xpReward: 100,
    },
  },
  {
    id: 'listening',
    stageNumber: 2,
    title: 'Chặng 2: Luyện Nghe Chuyên Ngành',
    subtitle: 'Audio Tracks 1–7 • Note Completion, Dictation & LMS (U2, U4, U6)',
    examWeight: 'Part 1 KTHP',
    accentHex: '#0EA5E9',
    bgSoft: 'bg-sky-50/90',
    borderSoft: 'border-sky-200',
    textAccent: 'text-sky-600',
    badgeBg: 'bg-sky-500',
    nodes: [
      {
        id: 'listen-u2',
        stage: 'listening',
        code: 'L-U2',
        title: 'Listening Unit 2',
        subtitle: 'Tracks 1–3: Human-Computer Interaction (HCI)',
        isCoreExam: true,
        xpReward: 60,
      },
      {
        id: 'listen-u4',
        stage: 'listening',
        code: 'L-U4',
        title: 'Listening Unit 4',
        subtitle: 'Tracks 4–5: Modern & Contemporary Architecture',
        isCoreExam: true,
        xpReward: 60,
      },
      {
        id: 'listen-u6',
        stage: 'listening',
        code: 'L-U6',
        title: 'Listening Unit 6',
        subtitle: 'Tracks 6–7: IT Project Management & Agile/Lean',
        isCoreExam: true,
        xpReward: 60,
      },
      {
        id: 'listen-lms',
        stage: 'listening',
        code: 'LMS',
        title: 'LMS Listening Tracks',
        subtitle: 'Tổng hợp bài nghe LMS UEH (Tracks 1–7)',
        isCoreExam: true,
        xpReward: 70,
      },
    ],
    chestAfter: {
      id: 'chest-2',
      title: 'Rương Kho Báu Chặng 2',
      subtitle: 'Thưởng cột mốc Nghe hiểu CTD2',
      xpReward: 120,
    },
  },
  {
    id: 'reading',
    stageNumber: 3,
    title: 'Chặng 3: Đọc Hiểu Học Thuật',
    subtitle: 'Split-Screen Reader • Units 1, 3, 5 & 5 Principles of Lean',
    examWeight: 'Part 3 KTHP',
    accentHex: '#10B981',
    bgSoft: 'bg-emerald-50/90',
    borderSoft: 'border-emerald-200',
    textAccent: 'text-emerald-600',
    badgeBg: 'bg-emerald-600',
    nodes: [
      {
        id: 'read-u1',
        stage: 'reading',
        code: 'R-U1',
        title: 'Reading Unit 1',
        subtitle: 'Đọc hiểu trọng tâm giáo trình U1',
        isCoreExam: true,
        xpReward: 60,
      },
      {
        id: 'read-u3',
        stage: 'reading',
        code: 'R-U3',
        title: 'Reading Unit 3',
        subtitle: 'Phân tích luận điểm & T/F/NG U3',
        isCoreExam: true,
        xpReward: 60,
      },
      {
        id: 'read-u5',
        stage: 'reading',
        code: 'R-U5',
        title: 'Reading Unit 5',
        subtitle: 'Đọc hiểu chuyên sâu & Synonym U5',
        isCoreExam: true,
        xpReward: 60,
      },
      {
        id: 'read-lean',
        stage: 'reading',
        code: 'LEAN',
        title: '5 Principles of Lean & LMS',
        subtitle: 'Summary/Table Completion chuẩn LMS',
        isCoreExam: true,
        xpReward: 70,
      },
    ],
    chestAfter: {
      id: 'chest-3',
      title: 'Rương Kho Báu Chặng 3',
      subtitle: 'Hoàn tất bộ 3 kỹ năng L-V-R (70đ)',
      xpReward: 150,
    },
  },
  {
    id: 'writing',
    stageNumber: 4,
    title: 'Chặng 4: Viết Luận Argumentative',
    subtitle: 'Writing Studio C1 • Paraphrasing, Hedging & Rubric 30 điểm',
    examWeight: 'Part 4 (30đ)',
    accentHex: '#F59E0B',
    bgSoft: 'bg-amber-50/90',
    borderSoft: 'border-amber-200',
    textAccent: 'text-amber-600',
    badgeBg: 'bg-amber-500',
    nodes: [
      {
        id: 'write-studio',
        stage: 'writing',
        code: 'ESSAY',
        title: 'Writing Studio (B2 → C1)',
        subtitle: 'Viết bài hoàn chỉnh theo đề LMS & U1,3,5',
        isCoreExam: true,
        xpReward: 80,
      },
      {
        id: 'write-paraphrase',
        stage: 'writing',
        code: 'PARA',
        title: 'Paraphrase Drill',
        subtitle: '5 kỹ thuật viết lại câu học thuật C1',
        xpReward: 60,
      },
      {
        id: 'write-hedging',
        stage: 'writing',
        code: 'HEDGE',
        title: 'Hedging & Structure Quiz',
        subtitle: 'Trắc nghiệm ngôn ngữ rào đón & bố cục',
        xpReward: 60,
      },
    ],
    chestAfter: {
      id: 'chest-4',
      title: 'Rương Kho Báu Chặng 4',
      subtitle: 'Sẵn sàng bước vào Phòng Thi Thử KTHP!',
      xpReward: 150,
    },
  },
  {
    id: 'mock',
    stageNumber: 5,
    title: 'Chặng 5: Phòng Thi Thử KTHP',
    subtitle: 'Đề mẫu LMS 70đ L-V-R + 30đ Writing • Luyện từng Part & Sửa lỗi sai',
    examWeight: '100 điểm KTHP',
    accentHex: '#F43F5E',
    bgSoft: 'bg-rose-50/90',
    borderSoft: 'border-rose-200',
    textAccent: 'text-rose-600',
    badgeBg: 'bg-rose-500',
    nodes: [
      {
        id: 'mock-full',
        stage: 'mock',
        code: 'FULL',
        title: 'Thi thử Full Test 100đ',
        subtitle: 'Mô phỏng phòng thi thật + bấm giờ',
        isCoreExam: true,
        xpReward: 120,
      },
      {
        id: 'mock-parts',
        stage: 'mock',
        code: 'PART',
        title: 'Luyện lẻ từng Part',
        subtitle: 'Chọn nhanh Part 1, 2, 3 hoặc 4',
        xpReward: 60,
      },
      {
        id: 'mock-mistakes',
        stage: 'mock',
        code: 'FIX',
        title: 'Ngân hàng Lỗi sai',
        subtitle: 'Làm lại các câu từng sai để đạt A+',
        xpReward: 60,
      },
    ],
  },
];

export const ALL_ROADMAP_NODES: RoadmapSubNode[] = ROADMAP_STAGES.flatMap((s) => s.nodes);
