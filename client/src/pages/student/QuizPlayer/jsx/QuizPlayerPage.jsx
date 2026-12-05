import { AlertTriangle, Check, Clock, Cloud, Send } from 'lucide-react';
import Button from '../../../../components/ui/Button/Button';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog/ConfirmDialog';
import EmptyState from '../../../../components/ui/EmptyState/EmptyState';
import Spinner from '../../../../components/ui/Spinner/Spinner';
import { formatCountdown } from '../../../../utils/formatTime';
import { useQuizPlayer } from '../js/useQuizPlayer';
import QuestionNavigator from './QuestionNavigator';
import QuestionView from './QuestionView';
import '../css/QuizPlayerPage.css';

export default function QuizPlayerPage() {
  const {
    isLoading,
    loadError,
    attempt,
    questions,
    currentIndex,
    setCurrentIndex,
    currentQuestion,
    answers,
    markedMap,
    remainingSeconds,
    saveState,
    isSubmitting,
    submitConfirmOpen,
    setSubmitConfirmOpen,
    tabWarnings,
    summary,
    selectOption,
    clearResponse,
    toggleMarkForReview,
    saveProgress,
    submitNow,
    exitToQuizzes,
  } = useQuizPlayer();

  if (isLoading) {
    return (
      <div className="qplayer-centered">
        <Spinner size="lg" />
        <p>Preparing your quiz environment...</p>
      </div>
    );
  }

  if (loadError || !attempt) {
    return (
      <div className="qplayer-centered">
        <EmptyState
          title="Cannot Open Quiz"
          description={loadError || 'This quiz attempt could not be initialized.'}
          action={
            <Button variant="primary" onClick={exitToQuizzes}>
              Back to Quizzes
            </Button>
          }
        />
      </div>
    );
  }

  const isLowTime = remainingSeconds <= 120;

  return (
    <div className="qplayer-shell">
      <header className="qplayer-topbar">
        <div className="qplayer-topbar__title">
          <span className="qplayer-topbar__brand">QuizPulse Assessment</span>
          <h1>{attempt.quizTitle}</h1>
        </div>

        <div className="qplayer-topbar__controls">
          <button
            type="button"
            className="qplayer-save-btn"
            onClick={saveProgress}
            title="Click to save progress now"
          >
            {saveState === 'saved' ? <Check size={14} /> : <Cloud size={14} />}
            <span>
              {saveState === 'saving'
                ? 'Saving...'
                : saveState === 'saved'
                ? 'Progress Saved'
                : saveState === 'error'
                ? 'Retry Save'
                : 'Auto-save Active'}
            </span>
          </button>

          <div className={`qplayer-timer ${isLowTime ? 'qplayer-timer--danger' : ''}`}>
            <Clock size={16} />
            <span>{formatCountdown(remainingSeconds)}</span>
          </div>

          <Button variant="accent" onClick={() => setSubmitConfirmOpen(true)}>
            <Send size={15} />
            Submit Quiz
          </Button>
        </div>
      </header>

      {(tabWarnings > 0 || attempt.negativeMarking) && (
        <div className="qplayer-banner-row">
          {attempt.negativeMarking && (
            <div className="qplayer-banner qplayer-banner--info">
              <AlertTriangle size={15} />
              <span>
                Negative marking enabled: -{attempt.negativeMarkValue} mark per incorrect answer.
              </span>
            </div>
          )}
          {tabWarnings > 0 && (
            <div className="qplayer-banner qplayer-banner--warn">
              <AlertTriangle size={15} />
              <span>
                Tab-switch warning count: {tabWarnings}. Please stay on this screen until submission.
              </span>
            </div>
          )}
        </div>
      )}

      <main className="qplayer-workspace">
        <div className="qplayer-workspace__main">
          <QuestionView
            question={currentQuestion}
            totalQuestions={questions.length}
            currentIndex={currentIndex}
            selectedOptionId={currentQuestion ? answers[currentQuestion.questionId] : null}
            isMarked={currentQuestion ? Boolean(markedMap[currentQuestion.questionId]) : false}
            onSelectOption={selectOption}
            onClearResponse={clearResponse}
            onToggleMark={toggleMarkForReview}
            onPrev={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            onNext={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
          />
        </div>

        <div className="qplayer-workspace__aside">
          <QuestionNavigator
            questions={questions}
            currentIndex={currentIndex}
            answers={answers}
            markedMap={markedMap}
            summary={summary}
            onSelectIndex={setCurrentIndex}
          />
        </div>
      </main>

      <ConfirmDialog
        open={submitConfirmOpen}
        onOpenChange={setSubmitConfirmOpen}
        title="Submit Quiz Attempt?"
        description={`You have answered ${summary.answered} of ${summary.total} questions (${summary.unanswered} unanswered, ${summary.marked} marked for review). Once submitted, answers cannot be changed.`}
        confirmLabel="Submit Final Answers"
        variant="primary"
        isLoading={isSubmitting}
        onConfirm={() => submitNow(false)}
      />
    </div>
  );
}
