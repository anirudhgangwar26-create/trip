import {
  BarChart3,
  Copy,
  Edit3,
  Lock,
  Plus,
  Rocket,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog/ConfirmDialog';
import Pagination from '../../../../components/ui/Pagination/Pagination';
import SearchBar from '../../../../components/ui/SearchBar/SearchBar.jsx';
import Select from '../../../../components/ui/Select/Select';
import Table from '../../../../components/ui/Table/Table';
import { ROUTE_PATHS } from '../../../../routes/routePaths';
import { formatDateTime } from '../../../../utils/formatDate';
import { useMyQuizzes } from '../js/useMyQuizzes';
import '../css/MyQuizzesPage.css';

export default function MyQuizzesPage() {
  const {
    quizzes,
    meta,
    isLoading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    setPage,
    goEdit,
    goResults,
    publishQuiz,
    closeQuiz,
    duplicateQuiz,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    isDeleting,
  } = useMyQuizzes();

  const columns = [
    {
      key: 'title',
      header: 'Quiz',
      render: (row) => (
        <div>
          <strong>{row.title}</strong>
          <div className="myq-sub">
            {row.subjectId?.subjectName || 'Subject'} · {row.questionIds?.length || 0} Qs ·{' '}
            {row.totalMarks} Marks · {row.duration}m
          </div>
        </div>
      ),
    },
    {
      key: 'window',
      header: 'Schedule',
      render: (row) => (
        <div className="myq-sub">
          <div>{formatDateTime(row.startTime)}</div>
          <div>→ {formatDateTime(row.endTime)}</div>
        </div>
      ),
    },
    {
      key: 'attemptCount',
      header: 'Attempts',
      render: (row) => `${row.attemptCount || 0} submitted`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          variant={
            row.status === 'published'
              ? 'success'
              : row.status === 'draft'
              ? 'warning'
              : 'neutral'
          }
        >
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const locked = (row.attemptCount || 0) > 0;
        return (
          <div className="myq-actions">
            {!locked ? (
              <Button variant="outline" size="sm" onClick={() => goEdit(row._id)}>
                <Edit3 size={14} />
                Edit
              </Button>
            ) : (
              <Badge variant="neutral">
                <Lock size={12} /> Locked
              </Badge>
            )}

            {row.status === 'draft' && (
              <Button variant="primary" size="sm" onClick={() => publishQuiz(row._id)}>
                <Rocket size={14} />
                Publish
              </Button>
            )}

            {row.status === 'published' && (
              <Button variant="outline" size="sm" onClick={() => closeQuiz(row._id)}>
                <XCircle size={14} />
                Close
              </Button>
            )}

            <Button variant="ghost" size="sm" onClick={() => goResults(row._id)}>
              <BarChart3 size={14} />
              Results
            </Button>

            <Button variant="ghost" size="sm" onClick={() => duplicateQuiz(row._id)}>
              <Copy size={14} />
              Duplicate
            </Button>

            {!locked && (
              <Button variant="danger" size="sm" onClick={() => setDeleteTarget(row)}>
                <Trash2 size={14} />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="myq-page">
      <div className="page-header">
        <div>
          <h1>My Quizzes</h1>
          <p>Manage drafts, publish live exam windows, duplicate templates, and monitor attempts.</p>
        </div>
        <Link to={ROUTE_PATHS.TEACHER_QUIZ_BUILDER}>
          <Button variant="primary">
            <Plus size={18} />
            New Quiz
          </Button>
        </Link>
      </div>

      <Card>
        <div className="toolbar-row">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search quiz by title..."
          />
          <div className="toolbar-filters">
            <Select
              id="myq-status"
              value={statusFilter}
              onChange={setStatusFilter}
              placeholder="All Statuses"
              options={[
                { value: 'draft', label: 'Draft' },
                { value: 'published', label: 'Published' },
                { value: 'closed', label: 'Closed' },
              ]}
            />
          </div>
        </div>

        <Table
          columns={columns}
          data={quizzes}
          isLoading={isLoading}
          emptyTitle="No quizzes created yet"
          emptyDescription="Use the Quiz Builder to assemble questions and publish to your classes."
        />

        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Quiz?"
        description={`Delete draft quiz "${deleteTarget?.title}" permanently?`}
        confirmLabel="Delete Quiz"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
