import { Star } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Card from '../../../../components/ui/Card/Card';
import Pagination from '../../../../components/ui/Pagination/Pagination';
import Select from '../../../../components/ui/Select/Select';
import Table from '../../../../components/ui/Table/Table';
import { formatDateTime } from '../../../../utils/formatDate';
import { useTeacherFeedback } from '../js/useTeacherFeedback';
import '../css/TeacherFeedbackPage.css';

export default function TeacherFeedbackPage() {
  const { feedbackItems, meta, isLoading, quizzes, quizId, setQuizId, setPage } =
    useTeacherFeedback();

  const columns = [
    {
      key: 'studentId',
      header: 'Student',
      render: (row) => (
        <div>
          <strong>{row.studentId?.name || 'Student'}</strong>
          <div className="tfb-sub">{row.studentId?.rollNumber || ''}</div>
        </div>
      ),
    },
    {
      key: 'quizId',
      header: 'Quiz',
      render: (row) => row.quizId?.title || 'Quiz',
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (row) => (
        <Badge variant={row.rating >= 4 ? 'success' : row.rating >= 3 ? 'warning' : 'danger'}>
          <Star size={12} /> {row.rating} / 5
        </Badge>
      ),
    },
    {
      key: 'comments',
      header: 'Comments',
      render: (row) => <p className="tfb-comment">{row.comments || 'No written comment'}</p>,
    },
    {
      key: 'createdAt',
      header: 'Submitted',
      render: (row) => <span className="tfb-sub">{formatDateTime(row.createdAt)}</span>,
    },
  ];

  return (
    <div className="tfb-page">
      <div className="page-header">
        <div>
          <h1>Student Feedback</h1>
          <p>Read post-quiz ratings and qualitative feedback submitted by your students.</p>
        </div>
      </div>

      <Card>
        <div className="toolbar-row">
          <div className="toolbar-filters">
            <Select
              id="tfb-quiz-filter"
              value={quizId}
              onChange={setQuizId}
              placeholder="All My Quizzes"
              options={quizzes.map((q) => ({ value: q._id, label: q.title }))}
            />
          </div>
        </div>

        <Table
          columns={columns}
          data={feedbackItems}
          isLoading={isLoading}
          emptyTitle="No student feedback yet"
        />

        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </Card>
    </div>
  );
}
