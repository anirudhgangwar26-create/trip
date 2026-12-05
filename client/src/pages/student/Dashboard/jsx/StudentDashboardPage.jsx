import { Award, Bell, CalendarClock, CheckCircle2, Clock, Play, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import LineChartCard from '../../../../components/charts/LineChartCard/LineChartCard';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import EmptyState from '../../../../components/ui/EmptyState/EmptyState';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import StatCard from '../../../../components/ui/StatCard/StatCard';
import Table from '../../../../components/ui/Table/Table';
import { ROUTE_PATHS } from '../../../../routes/routePaths';
import { formatDateTime } from '../../../../utils/formatDate';
import { useStudentDashboard } from '../js/useStudentDashboard';
import '../css/StudentDashboardPage.css';

const PRIORITY_VARIANT = {
  high: 'danger',
  medium: 'warning',
  low: 'info',
};

export default function StudentDashboardPage() {
  const { user, isLoading, kpis, quizzes, recentResults, performanceChart, announcements } =
    useStudentDashboard();

  const liveQuizzes = quizzes.filter((q) => q.isLive);
  const upcomingQuizzes = quizzes.filter((q) => !q.isLive);

  const resultColumns = [
    {
      key: 'quizId',
      header: 'Quiz',
      render: (row) => <strong>{row.quizId?.title || 'Quiz'}</strong>,
    },
    {
      key: 'score',
      header: 'Score',
      render: (row) => (
        <strong>
          {row.obtainedMarks} / {row.totalMarks} ({row.percentage}%)
        </strong>
      ),
    },
    {
      key: 'grade',
      header: 'Grade',
      render: (row) => <Badge variant="info">{row.grade}</Badge>,
    },
    {
      key: 'evaluatedAt',
      header: 'Evaluated',
      render: (row) => <span className="sdash-sub">{formatDateTime(row.evaluatedAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Review',
      render: (row) => (
        <Link to={`/student/result/${row.attemptId}`}>
          <Button variant="ghost" size="sm">
            View Result
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="sdash-page">
      <div className="page-header">
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0] || 'Student'}</h1>
          <p>
            {user?.classId
              ? `${user.classId.className} · Sem ${user.classId.semester} · Div ${user.classId.division}`
              : 'Stay on top of live quizzes, recent scores, and class notices.'}
          </p>
        </div>
        <div className="page-header__actions">
          <Link to={ROUTE_PATHS.STUDENT_HISTORY}>
            <Button variant="outline">Attempt History</Button>
          </Link>
          <Link to={ROUTE_PATHS.STUDENT_QUIZZES}>
            <Button variant="primary">
              <Play size={16} />
              Browse Quizzes
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <Skeleton variant="card" count={4} />
      ) : (
        <div className="bento-grid">
          <div className="bento-span-3">
            <StatCard
              label="Live Quizzes"
              value={kpis.liveQuizzesCount}
              hint="Available to start now"
              icon={Sparkles}
              tone="primary"
            />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="Upcoming"
              value={kpis.upcomingQuizzesCount}
              hint="Scheduled for your class"
              icon={CalendarClock}
              tone="accent"
            />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="Completed Quizzes"
              value={kpis.completedAttemptsCount}
              hint="Evaluated submissions"
              icon={CheckCircle2}
              tone="primary"
            />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="Average Score"
              value={`${kpis.averagePercentage}%`}
              hint="Across completed attempts"
              icon={Award}
              tone="accent"
            />
          </div>

          <div className="bento-span-7">
            <Card
              title="Live & Upcoming Quizzes"
              subtitle="Jump straight into an open assessment before its window closes"
              actions={
                <Link to={ROUTE_PATHS.STUDENT_QUIZZES}>
                  <Button variant="ghost" size="sm">
                    View All
                  </Button>
                </Link>
              }
            >
              {liveQuizzes.length === 0 && upcomingQuizzes.length === 0 ? (
                <EmptyState
                  title="No active or upcoming quizzes"
                  description="Your teachers have not scheduled any upcoming assessments for your class yet."
                />
              ) : (
                <div className="sdash-quiz-list">
                  {liveQuizzes.map((quiz) => (
                    <div key={quiz._id} className="sdash-quiz-row sdash-quiz-row--live">
                      <div className="sdash-quiz-row__meta">
                        <div className="sdash-quiz-row__badges">
                          <Badge variant="success">Live Now</Badge>
                          <Badge variant="neutral">{quiz.subjectId?.subjectCode || 'QUIZ'}</Badge>
                        </div>
                        <strong>{quiz.title}</strong>
                        <span className="sdash-sub">
                          <Clock size={13} /> {quiz.duration} mins · {quiz.totalMarks} marks ·{' '}
                          {quiz.attemptsRemaining} of {quiz.attemptLimit} attempts left · Ends{' '}
                          {formatDateTime(quiz.endTime)}
                        </span>
                      </div>
                      {quiz.attemptsRemaining > 0 ? (
                        <Link to={`/student/quiz/${quiz._id}/play`}>
                          <Button variant="primary" size="sm">
                            <Play size={14} />
                            Start Quiz
                          </Button>
                        </Link>
                      ) : (
                        <Badge variant="warning">Limit Reached</Badge>
                      )}
                    </div>
                  ))}

                  {upcomingQuizzes.map((quiz) => (
                    <div key={quiz._id} className="sdash-quiz-row">
                      <div className="sdash-quiz-row__meta">
                        <div className="sdash-quiz-row__badges">
                          <Badge variant="warning">Upcoming</Badge>
                          <Badge variant="neutral">{quiz.subjectId?.subjectCode || 'QUIZ'}</Badge>
                        </div>
                        <strong>{quiz.title}</strong>
                        <span className="sdash-sub">
                          Opens {formatDateTime(quiz.startTime)} · {quiz.duration} mins ·{' '}
                          {quiz.totalMarks} marks
                        </span>
                      </div>
                      <Badge variant="neutral">Scheduled</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div className="bento-span-5">
            <LineChartCard
              title="Score Progression"
              subtitle="Percentage trend across your recent quizzes"
              data={performanceChart}
              xKey="title"
              lineKey="percentage"
              lineLabel="Score %"
              stroke="#0E7C86"
            />
          </div>

          <div className="bento-span-7">
            <Card
              title="Recent Evaluated Results"
              actions={
                <Link to={ROUTE_PATHS.STUDENT_HISTORY}>
                  <Button variant="outline" size="sm">
                    Full History
                  </Button>
                </Link>
              }
            >
              <Table
                columns={resultColumns}
                data={recentResults}
                emptyTitle="No quiz results yet"
                emptyDescription="Complete a quiz to view your score breakdown and grade."
              />
            </Card>
          </div>

          <div className="bento-span-5">
            <Card
              title="Class & School Notices"
              actions={
                <Link to={ROUTE_PATHS.STUDENT_NOTIFICATIONS}>
                  <Button variant="ghost" size="sm">
                    <Bell size={14} />
                    Inbox
                  </Button>
                </Link>
              }
            >
              {announcements.length === 0 ? (
                <EmptyState
                  title="No announcements"
                  description="Important updates from your teachers and school will appear here."
                />
              ) : (
                <div className="sdash-notice-list">
                  {announcements.map((item) => (
                    <article key={item._id} className="sdash-notice">
                      <div className="sdash-notice__top">
                        <strong>{item.title}</strong>
                        <Badge variant={PRIORITY_VARIANT[item.priority] || 'info'}>
                          {item.priority}
                        </Badge>
                      </div>
                      <p className="sdash-notice__body">{item.content}</p>
                      <span className="sdash-sub">
                        {item.createdBy?.name || 'Administration'} · {formatDateTime(item.publishAt)}
                      </span>
                    </article>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
