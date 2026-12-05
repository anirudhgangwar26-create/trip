import { ArrowLeft, Award, CheckCircle2, Clock, Lock, MessageSquarePlus, MinusCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import PieChartCard from '../../../../components/charts/PieChartCard/PieChartCard';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import EmptyState from '../../../../components/ui/EmptyState/EmptyState';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import StatCard from '../../../../components/ui/StatCard/StatCard';
import { ROUTE_PATHS } from '../../../../routes/routePaths';
import { formatDateTime } from '../../../../utils/formatDate';
import { formatDurationLabel } from '../../../../utils/formatTime';
import { useStudentResult } from '../js/useStudentResult';
import ReviewQuestionItem from './ReviewQuestionItem';
import '../css/StudentResultPage.css';

export default function StudentResultPage() {
  const { data, isLoading, errorMessage } = useStudentResult();

  if (isLoading) {
    return (
      <div className="sresult-page">
        <Skeleton variant="card" count={3} />
      </div>
    );
  }

  if (errorMessage || !data?.result) {
    return (
      <div className="sresult-page">
        <EmptyState
          title="Result Not Available"
          description={errorMessage || 'We could not find an evaluated result for this attempt.'}
          action={
            <Link to={ROUTE_PATHS.STUDENT_HISTORY}>
              <Button variant="primary">Back to History</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const { result, attempt, showResults, review = [] } = data;
  const quiz = result.quizId || {};

  const pieData = [
    { name: 'Correct', value: result.correctAnswers || 0 },
    { name: 'Wrong', value: result.wrongAnswers || 0 },
    { name: 'Unanswered', value: result.unanswered || 0 },
  ];

  return (
    <div className="sresult-page">
      <div className="page-header">
        <div>
          <h1>{quiz.title || 'Quiz Result'}</h1>
          <p>
            {quiz.subjectId?.subjectName || 'Assessment'} · Attempt #{attempt?.attemptNumber || 1} ·
            Evaluated {formatDateTime(result.evaluatedAt)}
          </p>
        </div>
        <div className="page-header__actions">
          <Link to={ROUTE_PATHS.STUDENT_HISTORY}>
            <Button variant="outline">
              <ArrowLeft size={15} />
              Attempt History
            </Button>
          </Link>
          <Link to={`${ROUTE_PATHS.STUDENT_FEEDBACK}?quizId=${quiz._id || ''}`}>
            <Button variant="primary">
              <MessageSquarePlus size={15} />
              Leave Feedback
            </Button>
          </Link>
        </div>
      </div>

      <div className="bento-grid">
        <div className="bento-span-3">
          <StatCard
            label="Final Score"
            value={`${result.obtainedMarks} / ${result.totalMarks}`}
            hint={`${result.percentage}% achieved`}
            icon={Award}
            tone="primary"
          />
        </div>
        <div className="bento-span-3">
          <StatCard
            label="Grade"
            value={result.grade}
            hint={quiz.negativeMarking ? `Negative: -${quiz.negativeMarkValue}` : 'Standard scoring'}
            icon={CheckCircle2}
            tone="accent"
          />
        </div>
        <div className="bento-span-3">
          <StatCard
            label="Correct / Wrong"
            value={`${result.correctAnswers} / ${result.wrongAnswers}`}
            hint={`${result.unanswered} unanswered`}
            icon={XCircle}
            tone="primary"
          />
        </div>
        <div className="bento-span-3">
          <StatCard
            label="Time Taken"
            value={formatDurationLabel(attempt?.timeTaken || 0)}
            hint={`Allowed: ${quiz.duration || 0} mins`}
            icon={Clock}
            tone="accent"
          />
        </div>

        <div className="bento-span-5">
          <PieChartCard
            title="Response Breakdown"
            subtitle="Distribution of your answers in this attempt"
            data={pieData}
          />
        </div>

        <div className="bento-span-7">
          <Card title="Attempt Summary" subtitle="Recorded timestamps and scoring policy">
            <div className="sresult-summary">
              <div className="sresult-summary__row">
                <span>Started At</span>
                <strong>{formatDateTime(attempt?.startedAt)}</strong>
              </div>
              <div className="sresult-summary__row">
                <span>Submitted At</span>
                <strong>{formatDateTime(attempt?.submittedAt)}</strong>
              </div>
              <div className="sresult-summary__row">
                <span>Correct Answers</span>
                <Badge variant="success">
                  <CheckCircle2 size={12} /> {result.correctAnswers}
                </Badge>
              </div>
              <div className="sresult-summary__row">
                <span>Wrong Answers</span>
                <Badge variant="danger">
                  <XCircle size={12} /> {result.wrongAnswers}
                </Badge>
              </div>
              <div className="sresult-summary__row">
                <span>Unanswered</span>
                <Badge variant="neutral">
                  <MinusCircle size={12} /> {result.unanswered}
                </Badge>
              </div>
            </div>
          </Card>
        </div>

        <div className="bento-span-12">
          <Card
            title="Question-by-Question Review"
            subtitle={
              showResults
                ? 'Compare your chosen responses with the official answer key'
                : 'Solution visibility settings'
            }
          >
            {!showResults ? (
              <div className="sresult-locked">
                <Lock size={22} />
                <div>
                  <strong>Detailed Answer Key Disabled</strong>
                  <p>
                    Your teacher configured this quiz to hide question-level solutions after
                    submission.
                  </p>
                </div>
              </div>
            ) : review.length === 0 ? (
              <EmptyState title="No question snapshots available" />
            ) : (
              <div className="sresult-review-list">
                {review.map((item) => (
                  <ReviewQuestionItem key={item.questionId} item={item} />
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
