import { AlertTriangle, Calendar, Clock, Play, RotateCcw, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import { formatDateTime } from '../../../../utils/formatDate';
import '../css/QuizCard.css';

const STATE_BADGE = {
  active: { label: 'Live Now', variant: 'success' },
  upcoming: { label: 'Upcoming', variant: 'warning' },
  expired: { label: 'Closed', variant: 'neutral' },
};

export default function QuizCard({ quiz }) {
  const badge = STATE_BADGE[quiz.availabilityState] || STATE_BADGE.expired;

  return (
    <article className={`squiz-card ${quiz.availabilityState === 'active' ? 'squiz-card--live' : ''}`}>
      <div className="squiz-card__header">
        <div className="squiz-card__badges">
          <Badge variant={badge.variant}>{badge.label}</Badge>
          <Badge variant="neutral">{quiz.subjectId?.subjectCode || 'SUBJECT'}</Badge>
        </div>
        {quiz.negativeMarking && (
          <span className="squiz-card__neg">
            <AlertTriangle size={13} /> -{quiz.negativeMarkValue} negative
          </span>
        )}
      </div>

      <div className="squiz-card__body">
        <h3 className="squiz-card__title">{quiz.title}</h3>
        <p className="squiz-card__subject">{quiz.subjectId?.subjectName || 'General Assessment'}</p>
        {quiz.description && <p className="squiz-card__desc">{quiz.description}</p>}
      </div>

      <div className="squiz-card__stats">
        <div className="squiz-card__stat">
          <Clock size={14} />
          <span>{quiz.duration} mins</span>
        </div>
        <div className="squiz-card__stat">
          <ShieldCheck size={14} />
          <span>
            {quiz.questionCount || 0} Qs · {quiz.totalMarks} marks
          </span>
        </div>
        <div className="squiz-card__stat">
          <Calendar size={14} />
          <span>
            {quiz.availabilityState === 'upcoming'
              ? `Opens ${formatDateTime(quiz.startTime)}`
              : `Ends ${formatDateTime(quiz.endTime)}`}
          </span>
        </div>
      </div>

      <div className="squiz-card__footer">
        <span className="squiz-card__attempts">
          Attempts: <strong>{quiz.attemptsUsed}</strong> / {quiz.attemptLimit}
        </span>

        {quiz.hasInProgressAttempt ? (
          <Link to={`/student/quiz/${quiz._id}/play`}>
            <Button variant="accent" size="sm">
              <RotateCcw size={14} />
              Resume Quiz
            </Button>
          </Link>
        ) : quiz.canStart ? (
          <Link to={`/student/quiz/${quiz._id}/play`}>
            <Button variant="primary" size="sm">
              <Play size={14} />
              Start Quiz
            </Button>
          </Link>
        ) : quiz.availabilityState === 'upcoming' ? (
          <Button variant="outline" size="sm" disabled>
            Opens Soon
          </Button>
        ) : quiz.attemptsRemaining === 0 ? (
          <Button variant="outline" size="sm" disabled>
            Attempt Limit Reached
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Window Closed
          </Button>
        )}
      </div>
    </article>
  );
}
