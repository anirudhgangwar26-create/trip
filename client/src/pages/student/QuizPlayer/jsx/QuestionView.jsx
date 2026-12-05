import { ChevronLeft, ChevronRight, Eraser, Flag } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import '../css/QuestionView.css';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function QuestionView({
  question,
  totalQuestions,
  currentIndex,
  selectedOptionId,
  isMarked,
  onSelectOption,
  onClearResponse,
  onToggleMark,
  onPrev,
  onNext,
}) {
  if (!question) return null;

  return (
    <section className="qview">
      <div className="qview__top">
        <div className="qview__meta">
          <Badge variant="info">
            Question {currentIndex + 1} of {totalQuestions}
          </Badge>
          <Badge variant="neutral">
            {question.questionType === 'true_false' ? 'True / False' : 'Multiple Choice'}
          </Badge>
          <Badge variant="neutral">{question.marks} Mark(s)</Badge>
        </div>

        <Button
          variant={isMarked ? 'accent' : 'outline'}
          size="sm"
          onClick={() => onToggleMark(question.questionId)}
        >
          <Flag size={14} />
          {isMarked ? 'Marked for Review' : 'Mark for Review'}
        </Button>
      </div>

      <h2 className="qview__prompt">{question.questionText}</h2>

      <div className="qview__options" role="radiogroup" aria-label="Answer options">
        {(question.options || []).map((option, idx) => {
          const isSelected = String(selectedOptionId) === String(option.optionId);
          return (
            <label
              key={option.optionId}
              className={`qview__option ${isSelected ? 'qview__option--selected' : ''}`}
            >
              <input
                type="radio"
                name={`question-${question.questionId}`}
                value={option.optionId}
                checked={isSelected}
                onChange={() => onSelectOption(question.questionId, option.optionId)}
                className="qview__radio"
              />
              <span className="qview__letter">{OPTION_LETTERS[idx] || idx + 1}</span>
              <span className="qview__option-text">{option.optionText}</span>
            </label>
          );
        })}
      </div>

      <div className="qview__footer">
        <div className="qview__footer-left">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onClearResponse(question.questionId)}
            disabled={!selectedOptionId}
          >
            <Eraser size={14} />
            Clear Response
          </Button>
        </div>

        <div className="qview__footer-nav">
          <Button variant="outline" onClick={onPrev} disabled={currentIndex === 0}>
            <ChevronLeft size={16} />
            Previous
          </Button>
          <Button
            variant="primary"
            onClick={onNext}
            disabled={currentIndex >= totalQuestions - 1}
          >
            Next
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>
    </section>
  );
}
