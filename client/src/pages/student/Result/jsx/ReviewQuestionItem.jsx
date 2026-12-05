import { CheckCircle2, HelpCircle, MinusCircle, XCircle } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import '../css/ReviewQuestionItem.css';

export default function ReviewQuestionItem({ item }) {
  const isUnanswered = !item.selectedOptionId;
  const statusVariant = isUnanswered ? 'neutral' : item.isCorrect ? 'success' : 'danger';
  const statusLabel = isUnanswered ? 'Unanswered' : item.isCorrect ? 'Correct' : 'Incorrect';

  return (
    <article className="rview-item">
      <div className="rview-item__top">
        <div className="rview-item__badges">
          <Badge variant="neutral">Q{item.index}</Badge>
          <Badge variant={statusVariant}>
            {isUnanswered ? (
              <MinusCircle size={12} />
            ) : item.isCorrect ? (
              <CheckCircle2 size={12} />
            ) : (
              <XCircle size={12} />
            )}
            {statusLabel}
          </Badge>
        </div>
        <span className="rview-item__marks">
          Marks: <strong>{item.marksAwarded}</strong> / {item.marks}
        </span>
      </div>

      <h4 className="rview-item__question">{item.questionText}</h4>

      <div className="rview-item__options">
        {(item.options || []).map((opt) => {
          const isSelected = String(item.selectedOptionId) === String(opt.optionId);
          const isCorrectOpt = Boolean(opt.isCorrect);

          let optClass = 'rview-opt';
          if (isCorrectOpt) optClass += ' rview-opt--correct';
          else if (isSelected && !isCorrectOpt) optClass += ' rview-opt--wrong';

          return (
            <div key={opt.optionId} className={optClass}>
              <span className="rview-opt__text">{opt.optionText}</span>
              <div className="rview-opt__tags">
                {isSelected && <Badge variant="info">Your Choice</Badge>}
                {isCorrectOpt && <Badge variant="success">Correct Answer</Badge>}
              </div>
            </div>
          );
        })}
      </div>

      {item.explanation && (
        <div className="rview-item__explanation">
          <HelpCircle size={15} />
          <div>
            <strong>Explanation:</strong> {item.explanation}
          </div>
        </div>
      )}
    </article>
  );
}
