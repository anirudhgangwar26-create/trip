import { BookCheck, ClipboardList, FilePlus2, HelpCircle, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import StatCard from '../../../../components/ui/StatCard/StatCard';
import Table from '../../../../components/ui/Table/Table';
import { ROUTE_PATHS } from '../../../../routes/routePaths';
import { formatDateTime } from '../../../../utils/formatDate';
import { useTeacherDashboard } from '../js/useTeacherDashboard';
import '../css/TeacherDashboardPage.css';

export default function TeacherDashboardPage() {
  const { kpis, myClasses, activeQuizzes, upcomingQuizzes, recentResults, isLoading } =
    useTeacherDashboard();

  const recentColumns = [
    {
      key: 'studentId',
      header: 'Student',
      render: (row) => (
        <div>
          <strong>{row.studentId?.name || 'Student'}</strong>
          <div className="tdash-sub">{row.studentId?.rollNumber || ''}</div>
        </div>
      ),
    },
    {
      key: 'quizId',
      header: 'Quiz',
      render: (row) => row.quizId?.title || 'Quiz',
    },
    {
      key: 'obtainedMarks',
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
      header: 'Submitted',
      render: (row) => <span className="tdash-sub">{formatDateTime(row.evaluatedAt)}</span>,
    },
  ];

  return (
    <div className="tdash-page">
      <div className="page-header">
        <div>
          <h1>Teacher Workspace</h1>
          <p>Author reusable questions, schedule timed quizzes, and inspect student mastery.</p>
        </div>
        <div className="page-header__actions">
          <Link to={ROUTE_PATHS.TEACHER_STUDENTS}>
            <Button variant="outline">Manage Students</Button>
          </Link>
          <Link to={ROUTE_PATHS.TEACHER_QUIZ_BUILDER}>
            <Button variant="primary">
              <FilePlus2 size={16} />
              Create Quiz
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <Skeleton variant="card" count={4} />
      ) : (
        <div className="bento-grid">
          <div className="bento-span-3">
            <StatCard label="Assigned Classes" value={kpis.myClassesCount} icon={Users} tone="primary" />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="Total Quizzes"
              value={kpis.totalQuizzesCount}
              icon={ClipboardList}
              tone="accent"
            />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="Live Quizzes"
              value={kpis.activeQuizzesCount}
              icon={BookCheck}
              tone="primary"
            />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="My Questions"
              value={kpis.myQuestionsCount}
              icon={HelpCircle}
              tone="accent"
            />
          </div>

          <div className="bento-span-6">
            <Card
              title="Live & Upcoming Quizzes"
              actions={
                <Link to={ROUTE_PATHS.TEACHER_QUIZZES}>
                  <Button variant="ghost" size="sm">
                    View All
                  </Button>
                </Link>
              }
            >
              {activeQuizzes.length === 0 && upcomingQuizzes.length === 0 ? (
                <p className="tdash-empty">No live or upcoming quizzes right now.</p>
              ) : (
                <div className="tdash-quiz-list">
                  {activeQuizzes.map((q) => (
                    <div key={q._id} className="tdash-quiz-row">
                      <div>
                        <strong>{q.title}</strong>
                        <div className="tdash-sub">
                          {q.subjectId?.subjectName} · Ends {formatDateTime(q.endTime)}
                        </div>
                      </div>
                      <Badge variant="success">Live</Badge>
                    </div>
                  ))}
                  {upcomingQuizzes.map((q) => (
                    <div key={q._id} className="tdash-quiz-row">
                      <div>
                        <strong>{q.title}</strong>
                        <div className="tdash-sub">
                          {q.subjectId?.subjectName} · Starts {formatDateTime(q.startTime)}
                        </div>
                      </div>
                      <Badge variant="warning">Upcoming</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div className="bento-span-6">
            <Card title="My Assigned Classes">
              {myClasses.length === 0 ? (
                <p className="tdash-empty">No classes assigned to you yet. Ask your School Admin.</p>
              ) : (
                <div className="tdash-class-chips">
                  {myClasses.map((cls) => (
                    <div key={cls._id} className="tdash-class-chip">
                      <strong>{cls.className}</strong>
                      <span>
                        Sem {cls.semester} · Div {cls.division}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div className="bento-span-12">
            <Card
              title="Recent Evaluated Submissions"
              actions={
                <Link to={ROUTE_PATHS.TEACHER_RESULTS}>
                  <Button variant="outline" size="sm">
                    Full Analytics
                  </Button>
                </Link>
              }
            >
              <Table
                columns={recentColumns}
                data={recentResults}
                emptyTitle="No evaluated submissions yet"
              />
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
