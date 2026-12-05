export type PageId =
  | 'dashboard'
  | 'curriculum'
  | 'materials'
  | 'videos'
  | 'games'
  | 'quiz'
  | 'progress';

export interface DalilItem {
  arab: string;
  latin?: string;
  terjemahan: string;
  sumber: string;
}

export interface SubBab {
  id: string;
  chapterId: string;
  order: number;
  title: string;
  estimatedMinutes: number;
  summaryPoints: string[];
  explanation: string[];
  quranDalil: DalilItem;
  hadithDalil: DalilItem;
  hukumFiqih: string;
  contohPenerapan: string[];
  keywords: string[];
}

export interface FiqihChapter {
  id: string;
  order: number;
  questTitle: string;
  title: string;
  subtitle: string;
  realmName: string;
  imageUrl: string;
  chapterSummary: string;
  subBabs: SubBab[];
}

export interface CurriculumGoal {
  id: string;
  code: string;
  title: string;
  description: string;
  indicators: string[];
  competencies: string[];
}

export interface CurriculumData {
  phase: string;
  subject: string;
  capaianPembelajaran: string;
  tujuanPembelajaran: CurriculumGoal[];
}

export interface VideoLesson {
  id: string;
  chapterId: string;
  subBabTitle: string;
  title: string;
  description: string;
  duration: string;
  youtubeUrl: string;
  speaker: string;
}

export interface ChallengeQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: string;
}

export interface TrueFalseStatement {
  id: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
  reference: string;
}

export interface ConceptPair {
  id: string;
  term: string;
  definition: string;
  chapter: string;
}

export interface QuizQuestion {
  id: string;
  number: number;
  chapterTitle: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  arabicTitle: string;
  description: string;
  criteriaText: string;
  iconKey: 'lantern' | 'scroll' | 'compass' | 'crown' | 'shield' | 'star';
}

export interface ActivityRecord {
  id: string;
  timestamp: string;
  type: 'material' | 'video' | 'game' | 'quiz' | 'curriculum';
  title: string;
  xpEarned: number;
}

export interface QuizAttempt {
  id: string;
  date: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  answers: Record<string, number>;
}

export interface GameScores {
  fiqihChallengeBest: number;
  trueOrFalseBest: number;
  matchConceptBest: number;
  gamesPlayed: number;
}

export interface StudentProgress {
  studentName: string;
  studentClass: string;
  xp: number;
  completedSubBabs: string[];
  watchedVideos: string[];
  videoNotes: Record<string, string>;
  gameScores: GameScores;
  quizAttempts: QuizAttempt[];
  unlockedBadges: string[];
  activities: ActivityRecord[];
  lastSubBabId: string;
}
