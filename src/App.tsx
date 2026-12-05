import { useEffect, useState } from 'react';
import { CurriculumPage } from './components/CurriculumPage';
import { DashboardPage } from './components/DashboardPage';
import { GameZonePage } from './components/GameZonePage';
import { LayoutShell } from './components/LayoutShell';
import { MaterialsPage } from './components/MaterialsPage';
import { ProgressPage } from './components/ProgressPage';
import { QuizPage } from './components/QuizPage';
import { VideosPage } from './components/VideosPage';
import { FIQIH_CHAPTERS } from './data/fiqihData';
import {
  CurriculumData,
  PageId,
  QuizAttempt,
  StudentProgress,
  SubBab,
  VideoLesson,
} from './types/fiqih';
import { soundFX } from './utils/sound';
import {
  computeUnlockedBadges,
  createActivity,
  DEFAULT_PROGRESS,
  loadCurriculum,
  loadProgress,
  loadSoundEnabled,
  loadTheme,
  loadVideos,
  saveCurriculum,
  saveProgress,
  saveSoundEnabled,
  saveTheme,
  saveVideos,
} from './utils/storage';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [progress, setProgress] = useState<StudentProgress>(() => loadProgress());
  const [curriculum, setCurriculum] = useState<CurriculumData>(() => loadCurriculum());
  const [videos, setVideos] = useState<VideoLesson[]>(() => loadVideos());
  const [selectedSubBabId, setSelectedSubBabId] = useState<string>(
    () => loadProgress().lastSubBabId || 'sub-1-1'
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundEnabled());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    soundFX.enabled = soundEnabled;
    saveSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 4200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const updateProgressWithBadges = (updater: (prev: StudentProgress) => StudentProgress) => {
    setProgress((prev) => {
      const updated = updater(prev);
      const nextBadges = computeUnlockedBadges(updated);
      return { ...updated, unlockedBadges: nextBadges };
    });
  };

  const handleNavigate = (page: PageId) => {
    soundFX.playClick();
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartChapter = (chapterId: string) => {
    const ch = FIQIH_CHAPTERS.find((c) => c.id === chapterId);
    const firstSub = ch?.subBabs[0]?.id ?? 'sub-1-1';
    setSelectedSubBabId(firstSub);
    updateProgressWithBadges((prev) => ({ ...prev, lastSubBabId: firstSub }));
    handleNavigate('materials');
  };

  const handleStartSubBab = (subBabId: string) => {
    setSelectedSubBabId(subBabId);
    updateProgressWithBadges((prev) => ({ ...prev, lastSubBabId: subBabId }));
    handleNavigate('materials');
  };

  const handleSelectSubBab = (subBabId: string) => {
    soundFX.playClick();
    setSelectedSubBabId(subBabId);
    updateProgressWithBadges((prev) => ({ ...prev, lastSubBabId: subBabId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCompleteSubBab = (subBab: SubBab) => {
    const alreadyDone = progress.completedSubBabs.includes(subBab.id);
    if (alreadyDone) {
      soundFX.playClick();
      updateProgressWithBadges((prev) => ({
        ...prev,
        completedSubBabs: prev.completedSubBabs.filter((id) => id !== subBab.id),
      }));
      showToast(`Status selesai untuk "${subBab.title}" dibatalkan.`);
    } else {
      soundFX.playComplete();
      const xpReward = 50;
      updateProgressWithBadges((prev) => ({
        ...prev,
        xp: prev.xp + xpReward,
        completedSubBabs: [...prev.completedSubBabs, subBab.id],
        activities: [
          createActivity('material', `Menyelesaikan materi: ${subBab.title}`, xpReward),
          ...prev.activities,
        ],
      }));
      showToast(`Alhamdulillah! "${subBab.title}" selesai dipelajari (+${xpReward} XP).`);
    }
  };

  const handleSaveCurriculum = (updated: CurriculumData) => {
    setCurriculum(updated);
    saveCurriculum(updated);
    soundFX.playComplete();
    showToast('Capaian & Tujuan Pembelajaran berhasil diperbarui dan disimpan.');
  };

  const handleSaveVideos = (updatedVideos: VideoLesson[]) => {
    setVideos(updatedVideos);
    saveVideos(updatedVideos);
    soundFX.playComplete();
    showToast('Daftar video pembelajaran dan URL YouTube berhasil diperbarui.');
  };

  const handleToggleWatchedVideo = (video: VideoLesson) => {
    const alreadyWatched = progress.watchedVideos.includes(video.id);
    if (alreadyWatched) {
      soundFX.playClick();
      updateProgressWithBadges((prev) => ({
        ...prev,
        watchedVideos: prev.watchedVideos.filter((id) => id !== video.id),
      }));
      showToast(`Penanda tontonan untuk "${video.title}" dibatalkan.`);
    } else {
      soundFX.playComplete();
      const xpReward = 30;
      updateProgressWithBadges((prev) => ({
        ...prev,
        xp: prev.xp + xpReward,
        watchedVideos: [...prev.watchedVideos, video.id],
        activities: [
          createActivity('video', `Menonton video: ${video.title}`, xpReward),
          ...prev.activities,
        ],
      }));
      showToast(`Video "${video.title}" ditandai sudah ditonton (+${xpReward} XP).`);
    }
  };

  const handleSaveVideoNote = (videoId: string, note: string) => {
    updateProgressWithBadges((prev) => ({
      ...prev,
      videoNotes: {
        ...prev.videoNotes,
        [videoId]: note,
      },
    }));
  };

  const handleRecordGameResult = (
    gameType: 'challenge' | 'truefalse' | 'match',
    score: number,
    xpEarned: number,
    label: string
  ) => {
    updateProgressWithBadges((prev) => {
      const nextScores = { ...prev.gameScores, gamesPlayed: prev.gameScores.gamesPlayed + 1 };
      if (gameType === 'challenge') {
        nextScores.fiqihChallengeBest = Math.max(nextScores.fiqihChallengeBest, score);
      } else if (gameType === 'truefalse') {
        nextScores.trueOrFalseBest = Math.max(nextScores.trueOrFalseBest, score);
      } else if (gameType === 'match') {
        nextScores.matchConceptBest = Math.max(nextScores.matchConceptBest, score);
      }
      return {
        ...prev,
        xp: prev.xp + xpEarned,
        gameScores: nextScores,
        activities: [
          createActivity('game', `${label} (Skor ${score})`, xpEarned),
          ...prev.activities,
        ],
      };
    });
    showToast(`${label} selesai! Kamu memperoleh +${xpEarned} XP.`);
  };

  const handleSubmitQuiz = (attempt: QuizAttempt, xpEarned: number) => {
    updateProgressWithBadges((prev) => ({
      ...prev,
      xp: prev.xp + xpEarned,
      quizAttempts: [attempt, ...prev.quizAttempts],
      activities: [
        createActivity(
          'quiz',
          `Menyelesaikan Kuis Evaluasi Fiqih (Nilai ${attempt.score}/100)`,
          xpEarned
        ),
        ...prev.activities,
      ],
    }));
    showToast(`Evaluasi terkumpul! Nilaimu ${attempt.score}/100 (+${xpEarned} XP).`);
  };

  const handleUpdateProfile = (studentName: string, studentClass: string) => {
    soundFX.playComplete();
    updateProgressWithBadges((prev) => ({
      ...prev,
      studentName,
      studentClass,
    }));
    showToast(`Profil diperbarui untuk ${studentName}.`);
  };

  const handleResetProgress = () => {
    soundFX.playClick();
    setProgress(DEFAULT_PROGRESS);
    saveProgress(DEFAULT_PROGRESS);
    showToast('Seluruh progres belajar berhasil direset ke kondisi awal.');
  };

  return (
    <LayoutShell
      activePage={activePage}
      onNavigate={handleNavigate}
      progress={progress}
      theme={theme}
      onToggleTheme={() => {
        soundFX.playClick();
        setTheme((t) => (t === 'light' ? 'dark' : 'light'));
      }}
      soundEnabled={soundEnabled}
      onToggleSound={() => setSoundEnabled((s) => !s)}
      toastMessage={toastMessage}
      onDismissToast={() => setToastMessage(null)}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          progress={progress}
          onNavigate={handleNavigate}
          onStartChapter={handleStartChapter}
          onStartSubBab={handleStartSubBab}
          onUpdateProfile={handleUpdateProfile}
        />
      )}

      {activePage === 'curriculum' && (
        <CurriculumPage
          curriculum={curriculum}
          onSaveCurriculum={handleSaveCurriculum}
        />
      )}

      {activePage === 'materials' && (
        <MaterialsPage
          selectedSubBabId={selectedSubBabId}
          onSelectSubBab={handleSelectSubBab}
          progress={progress}
          onToggleCompleteSubBab={handleToggleCompleteSubBab}
        />
      )}

      {activePage === 'videos' && (
        <VideosPage
          videos={videos}
          onSaveVideos={handleSaveVideos}
          progress={progress}
          onToggleWatchedVideo={handleToggleWatchedVideo}
          onSaveVideoNote={handleSaveVideoNote}
        />
      )}

      {activePage === 'games' && (
        <GameZonePage
          progress={progress}
          onRecordGameResult={handleRecordGameResult}
        />
      )}

      {activePage === 'quiz' && (
        <QuizPage
          progress={progress}
          onSubmitQuiz={handleSubmitQuiz}
        />
      )}

      {activePage === 'progress' && (
        <ProgressPage
          progress={progress}
          onResetProgress={handleResetProgress}
          onNavigate={handleNavigate}
        />
      )}
    </LayoutShell>
  );
}
