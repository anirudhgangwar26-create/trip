import { Eye, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import Pagination from '../../../../components/ui/Pagination/Pagination';
import Table from '../../../../components/ui/Table/Table';
import Tabs from '../../../../components/ui/Tabs/Tabs';
import { formatDateTime } from '../../../../utils/formatDate';
import { formatDurationLabel } from '../../../../utils/formatTime';
import { useStudentHistory } from '../js/useStudentHistory';
import '../css/StudentHistoryPage.css';

export default function StudentHistoryPage() {
  const { results, attempts, meta, page, setPage, isLoading } = useStudentHistory();

  const resultColumns = [
    {
      key: 'quizId',
      header: 'Quiz',
      render: (row) => (
        <div>
          <strong>{row.quizId?.title || 'Quiz'}</strong>
          <div className="shist-sub">{row.quizId?.subjectId?.subjectName || ''}</div>
        </div>
      ),
    },
    {
      key: 'attemptNumber',
      header: 'Attempt',
      render: (row) => <Badge variant="neutral">#{row.attemptId?.attemptNumber || 1}</Badge>,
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
      key: 'timeTaken',
      header: 'Duration',
      render: (row) => formatDurationLabel(row.attemptId?.timeTaken || 0),
    },
    {
      key: 'evaluatedAt',
      header: 'Evaluated',
      render: (row) => <span className="shist-sub">{formatDateTime(row.evaluatedAt)}</span>,
    },
    {
      key: 'action',
      header: 'Review',
      render: (row) => (
        <Link to={`/student/result/${row.attemptId?._id || row.attemptId}`}>
          <Button variant="outline" size="sm">
            <Eye size={14} />
            View Result
          </Button>
        </Link>
      ),
    },
  ];

  const attemptColumns = [
    {
      key: 'quizId',
      header: 'Quiz',
      render: (row) => (
        <div>
          <strong>{row.quizId?.title || 'Quiz'}</strong>
          <div className="shist-sub">{row.quizId?.subjectId?.subjectName || ''}</div>
        </div>
      ),
    },
    {
      key: 'attemptNumber',
      header: 'Attempt #',
      render: (row) => `#${row.attemptNumber}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'evaluated' ? 'success' : 'warning'}>
          {row.status === 'in_progress' ? 'In Progress' : row.status}
        </Badge>
      ),
    },
    {
      key: 'startedAt',
      header: 'Started',
      render: (row) => <span className="shist-sub">{formatDateTime(row.startedAt)}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) =>
        row.status === 'in_progress' ? (
          <Link to={`/student/quiz/${row.quizId?._id}/play`}>
            <Button variant="accent" size="sm">
              <Play size={14} />
              Resume
            </Button>
          </Link>
        ) : (
          <Link to={`/student/result/${row._id}`}>
            <Button variant="ghost" size="sm">
              <Eye size={14} />
              View Result
            </Button>
          </Link>
        ),
    },
  ];

  const tabItems = [
    {
      value: 'results',
      label: `Evaluated Results (${meta.total || results.length})`,
      content: (
        <Card>
          <Table
            columns={resultColumns}
            data={results}
            isLoading={isLoading}
            emptyTitle="No evaluated results yet"
            emptyDescription="Completed quizzes will appear here once evaluated."
          />
          <Pagination
            page={meta.page || page}
            totalPages={meta.totalPages || 1}
            total={meta.total || 0}
            onPageChange={setPage}
          />
        </Card>
      ),
    },
    {
      value: 'attempts',
      label: `All Attempts (${attempts.length})`,
      content: (
        <Card>
          <Table
            columns={attemptColumns}
            data={attempts}
            isLoading={isLoading}
            emptyTitle="No quiz attempts recorded"
            emptyDescription="Start an active quiz from the Available Quizzes page."
          />
        </Card>
      ),
    },
  ];

  return (
    <div className="shist-page">
      <div className="page-header">
        <div>
          <h1>Attempt History & Results</h1>
          <p>Review your evaluated scores, grades, and resume any open in-progress attempts.</p>
        </div>
      </div>

      <Tabs items={tabItems} defaultValue="results" />
    </div>
  );
}
