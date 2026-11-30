import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  CheckCircle2,
  XCircle,
  Clock,
  Trophy,
  Compass,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { QuizCategory } from '@/types/xroad';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useQuizStore, type QuizMode } from '@/store/useQuizStore';

const CATEGORIES: (QuizCategory | 'all')[] = [
  'all',
  'architecture',
  'security',
  'flows',
  'administration',
];

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuizModal() {
  const { t } = useTranslation();
  const language = useGalaxyStore((s) => s.language);
  const setMode = useGalaxyStore((s) => s.setMode);
  const jumpToNodeInExplorer = useGalaxyStore((s) => s.jumpToNodeInExplorer);

  const status = useQuizStore((s) => s.status);
  const quizMode = useQuizStore((s) => s.quizMode);
  const sessionQuestions = useQuizStore((s) => s.sessionQuestions);
  const currentIndex = useQuizStore((s) => s.currentIndex);
  const answers = useQuizStore((s) => s.answers);
  const timeRemainingSec = useQuizStore((s) => s.timeRemainingSec);
  const bestScorePercent = useQuizStore((s) => s.bestScorePercent);
  const totalAttempts = useQuizStore((s) => s.totalAttempts);
  const lastScorePercent = useQuizStore((s) => s.lastScorePercent);

  const startQuiz = useQuizStore((s) => s.startQuiz);
  const submitAnswer = useQuizStore((s) => s.submitAnswer);
  const nextQuestion = useQuizStore((s) => s.nextQuestion);
  const resetToLobby = useQuizStore((s) => s.resetToLobby);
  const tickTimer = useQuizStore((s) => s.tickTimer);

  const [selectedMode, setSelectedMode] = useState<QuizMode>('practice');
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory | 'all'>('all');

  useEffect(() => {
    if (status !== 'active' || quizMode !== 'exam') return;
    const id = window.setInterval(tickTimer, 1000);
    return () => window.clearInterval(id);
  }, [status, quizMode, tickTimer]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMode('explore');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setMode]);

  const currentQuestion = sessionQuestions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
      className="fixed inset-0 z-30 flex items-center justify-center p-4 pt-20 bg-space-black/75 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-2xl max-h-[85vh] hud-panel rounded-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-space-border/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-xroad-purple/20 border border-xroad-purple/50 flex items-center justify-center text-xroad-purple">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 id="quiz-modal-title" className="font-display font-bold text-base text-white">
                {t('quiz.title')}
              </h2>
              <p className="text-xs text-slate-400">{t('quiz.subtitle')}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMode('explore')}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label={t('quiz.close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* LOBBY */}
        {status === 'idle' && (
          <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
            {/* Persisted Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-space-deep/80 border border-space-border flex items-center gap-3">
                <Trophy className="w-6 h-6 text-xroad-green" />
                <div>
                  <div className="text-[11px] text-slate-400 uppercase font-mono">
                    {t('quiz.bestScore')}
                  </div>
                  <div className="text-xl font-display font-bold text-white">
                    {bestScorePercent}%
                  </div>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-space-deep/80 border border-space-border flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-xroad-cyan" />
                <div>
                  <div className="text-[11px] text-slate-400 uppercase font-mono">
                    {t('quiz.attempts')}
                  </div>
                  <div className="text-xl font-display font-bold text-white">{totalAttempts}</div>
                </div>
              </div>
            </div>

            {/* Mode choice */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  { id: 'practice', title: t('quiz.modePractice'), desc: t('quiz.modePracticeDesc') },
                  { id: 'exam', title: t('quiz.modeExam'), desc: t('quiz.modeExamDesc') },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMode(m.id)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    selectedMode === m.id
                      ? 'bg-xroad-purple/20 border-xroad-purple shadow-glow-purple'
                      : 'bg-space-deep/60 border-space-border hover:border-slate-500'
                  }`}
                >
                  <div className="font-display font-semibold text-sm text-white">{m.title}</div>
                  <p className="text-xs text-slate-300 mt-1">{m.desc}</p>
                </button>
              ))}
            </div>

            {/* Category filter */}
            <div>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-xroad-cyan/20 border-xroad-cyan text-xroad-cyan'
                          : 'bg-space-deep/60 border-space-border text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {cat === 'all' ? t('quiz.categoryAll') : t(`quiz.categories.${cat}`)}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => startQuiz(selectedMode, selectedCategory)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-xroad-blue to-xroad-purple hover:opacity-95 text-white font-display font-bold text-sm shadow-glow-blue transition-opacity"
            >
              {t('quiz.start')}
            </button>
          </div>
        )}

        {/* ACTIVE QUESTION */}
        {status === 'active' && currentQuestion && (
          <div className="p-6 overflow-y-auto custom-scrollbar space-y-5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xroad-cyan font-semibold">
                  {t('quiz.questionOf', {
                    current: currentIndex + 1,
                    total: sessionQuestions.length,
                  })}
                </span>
                <span className="px-2 py-0.5 rounded bg-space-deep border border-space-border text-slate-300">
                  {t(`quiz.categories.${currentQuestion.category}`)}
                </span>
              </div>

              {quizMode === 'exam' && (
                <span className="inline-flex items-center gap-1 font-mono text-xroad-cyan bg-space-deep px-2.5 py-1 rounded-lg border border-space-border">
                  <Clock className="w-3.5 h-3.5" />
                  {formatTimer(timeRemainingSec)}
                </span>
              )}
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-space-deep rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-xroad-blue to-xroad-cyan transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / sessionQuestions.length) * 100}%` }}
              />
            </div>

            <h3 className="font-display font-semibold text-base sm:text-lg text-white leading-snug">
              {currentQuestion.question[language]}
            </h3>

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const displayLetter = String.fromCharCode(65 + idx);
                const isSelected = currentAnswer?.selectedOptionId === opt.id;
                const isCorrectOpt = currentQuestion.correctOptionId === opt.id;
                const showFeedback = Boolean(currentAnswer) && quizMode === 'practice';

                let classes =
                  'bg-space-deep/70 border-space-border hover:border-xroad-cyan/60 text-slate-200';
                if (showFeedback) {
                  if (isCorrectOpt) {
                    classes = 'bg-xroad-green/15 border-xroad-green text-white';
                  } else if (isSelected && !isCorrectOpt) {
                    classes = 'bg-xroad-red/15 border-xroad-red text-white';
                  } else {
                    classes = 'bg-space-deep/40 border-space-border/50 text-slate-400';
                  }
                } else if (isSelected) {
                  classes = 'bg-xroad-blue/25 border-xroad-cyan text-white';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(currentAnswer)}
                    onClick={() => submitAnswer(currentQuestion.id, opt.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${classes}`}
                  >
                    <span className="font-mono text-xs uppercase px-1.5 py-0.5 rounded bg-space-black/60 border border-space-border/80 shrink-0 mt-0.5">
                      {displayLetter}
                    </span>
                    <span className="text-sm leading-relaxed">{opt.text[language]}</span>
                  </button>
                );
              })}
            </div>

            {/* Practice explanation & jump to 3D */}
            {currentAnswer && quizMode === 'practice' && (
              <div
                role="status"
                aria-live="polite"
                className={`p-4 rounded-xl border space-y-2.5 ${
                  currentAnswer.isCorrect
                    ? 'bg-xroad-green/10 border-xroad-green/45'
                    : 'bg-xroad-red/10 border-xroad-red/45'
                }`}
              >
                <div className="flex items-center gap-2 font-display font-semibold text-sm">
                  {currentAnswer.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-xroad-green" />
                      <span className="text-xroad-green">{t('quiz.correct')}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-xroad-red" />
                      <span className="text-xroad-red">{t('quiz.incorrect')}</span>
                    </>
                  )}
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {currentQuestion.explanation[language]}
                </p>
                <button
                  type="button"
                  onClick={() => jumpToNodeInExplorer(currentQuestion.relatedNodeId)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-xroad-cyan hover:text-white transition-colors"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{t('quiz.viewInGalaxy')}</span>
                </button>
              </div>
            )}

            {currentAnswer && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="px-5 py-2.5 rounded-xl bg-xroad-blue hover:bg-xroad-blue/90 text-white font-display font-semibold text-sm shadow-glow-blue transition-colors"
                >
                  {currentIndex + 1 < sessionQuestions.length
                    ? t('quiz.submitNext')
                    : t('quiz.finish')}
                </button>
              </div>
            )}
          </div>
        )}

        {/* RESULTS */}
        {status === 'finished' && (
          <div className="p-6 overflow-y-auto custom-scrollbar space-y-5">
            <div className="text-center p-5 rounded-2xl bg-space-deep/80 border border-space-border">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                {t('quiz.scoreLabel')}
              </div>
              <div
                className={`text-5xl font-display font-bold mt-2 ${
                  (lastScorePercent ?? 0) >= 75 ? 'text-xroad-green' : 'text-xroad-cyan'
                }`}
              >
                {lastScorePercent ?? 0}%
              </div>
              <div className="text-sm font-display font-semibold text-white mt-2">
                {(lastScorePercent ?? 0) >= 75 ? t('quiz.passed') : t('quiz.keepStudying')}
              </div>
            </div>

            {/* Review list */}
            <div className="space-y-2.5 max-h-60 overflow-y-auto custom-scrollbar pr-1">
              {sessionQuestions.map((q) => {
                const ans = answers[q.id];
                const ok = ans?.isCorrect ?? false;
                return (
                  <div
                    key={q.id}
                    className="p-3 rounded-xl bg-space-deep/60 border border-space-border/80 space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-white">
                        {q.question[language]}
                      </span>
                      {ok ? (
                        <CheckCircle2 className="w-4 h-4 text-xroad-green shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-xroad-red shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">{q.explanation[language]}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={resetToLobby}
                className="px-4 py-2 rounded-xl bg-space-deep border border-space-border hover:border-xroad-cyan text-xs font-display font-semibold text-white flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('quiz.retry')}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('explore')}
                className="px-4 py-2 rounded-xl bg-xroad-blue hover:bg-xroad-blue/90 text-xs font-display font-semibold text-white"
              >
                {t('quiz.close')}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
