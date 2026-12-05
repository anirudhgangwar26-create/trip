import { Flag } from 'lucide-react';
import '../css/QuestionNavigator.css';

export default function QuestionNavigator({
  questions = [],
  currentIndex,
  answers,
  markedMap,
  summary,
  onSelectIndex,
}) {
  return (
    <aside className="qnav" aria-label="Question navigator">
      <div className="qnav__header">
        <h3>Question Palette</h3>
        <span className="qnav__count">
          {summary.answered}/{summary.total} Answered
        </span>
      </div>

      <div className="qnav__grid">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = Boolean(answers[q.questionId]);
          const isMarked = Boolean(markedMap[q.questionId]);

          let stateClass = 'qnav__cell--unanswered';
          if (isMarked) stateClass = 'qnav__cell--marked';
          else if (isAnswered) stateClass = 'qnav__cell--answered';

          return (
            <button
              key={q.questionId}
              type="button"
              onClick={() => onSelectIndex(idx)}
              className={`qnav__cell ${stateClass} ${isCurrent ? 'qnav__cell--current' : ''}`}
              aria-label={`Go to question ${idx + 1}`}
            >
              <span>{idx + 1}</span>
              {isMarked && <Flag size={10} className="qnav__flag" />}
            </button>
          );
        })}
      </div>

      <div className="qnav__legend">
        <div className="qnav__legend-item">
          <span className="qnav__swatch qnav__swatch--answered" />
          <span>Answered ({summary.answered})</span>
        </div>
        <div className="qnav__legend-item">
          <span className="qnav__swatch qnav__swatch--marked" />
          <span>Marked for Review ({summary.marked})</span>
        </div>
        <div className="qnav__legend-item">
          <span className="qnav__swatch qnav__swatch--unanswered" />
          <span>Not Answered ({summary.unanswered})</span>
        </div>
      </div>
    </aside>
  );
}
