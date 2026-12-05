import { ClipboardList } from 'lucide-react';
import EmptyState from '../../../../components/ui/EmptyState/EmptyState';
import SearchBar from '../../../../components/ui/SearchBar/SearchBar.jsx';
import Select from '../../../../components/ui/Select/Select';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import { useStudentQuizList } from '../js/useStudentQuizList';
import QuizCard from './QuizCard';
import '../css/StudentQuizListPage.css';

const STATE_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'active', label: 'Live Now' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'expired', label: 'Closed' },
];

export default function StudentQuizListPage() {
  const {
    quizzes,
    isLoading,
    search,
    setSearch,
    stateFilter,
    setStateFilter,
    subjectFilter,
    setSubjectFilter,
    subjectOptions,
  } = useStudentQuizList();

  return (
    <div className="squiz-list-page">
      <div className="page-header">
        <div>
          <h1>Available Quizzes</h1>
          <p>Browse published assessments assigned to your class, check attempt limits, and start.</p>
        </div>
      </div>

      <div className="squiz-list-filters">
        <div className="squiz-list-filters__search">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search quizzes by title or subject..."
          />
        </div>
        <Select
          id="student-quiz-state"
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          options={STATE_OPTIONS}
        />
        <Select
          id="student-quiz-subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          placeholder="All Subjects"
          options={subjectOptions}
        />
      </div>

      {isLoading ? (
        <Skeleton variant="card" count={3} />
      ) : quizzes.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No quizzes match your filters"
          description="Try clearing your search or status filter, or check back when your teacher publishes a new quiz."
        />
      ) : (
        <div className="squiz-list-grid">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz._id} quiz={quiz} />
          ))}
        </div>
      )}
    </div>
  );
}
