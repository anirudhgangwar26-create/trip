import { Award, BarChart2, Download, Printer, Target, Users } from 'lucide-react';
import BarChartCard from '../../../../components/charts/BarChartCard/BarChartCard';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import EmptyState from '../../../../components/ui/EmptyState/EmptyState';
import Select from '../../../../components/ui/Select/Select';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import StatCard from '../../../../components/ui/StatCard/StatCard';
import Table from '../../../../components/ui/Table/Table';
import { formatDurationLabel } from '../../../../utils/formatTime';
import { useTeacherResults } from '../js/useTeacherResults';
import '../css/TeacherResultsPage.css';

export default function TeacherResultsPage() {
  const {
    quizzes,
    selectedQuizId,
    handleSelectQuiz,
    isLoading,
    summary,
    results,
    questionAccuracy,
    questionChartData,
    handleExportCsv,
    handlePrint,
  } = useTeacherResults();

  const resultColumns = [
    { key: 'rank', header: '#', render: (_row, idx) => <strong>{idx + 1}</strong> },
    {
      key: 'studentId',
      header: 'Student',
      render: (row) => (
        <div>
          <strong>{row.studentId?.name || 'Student'}</strong>
          <div className="tres-sub">
            {row.studentId?.rollNumber || 'No Roll'} · {row.studentId?.classId?.className || ''}
          </div>
        </div>
      ),
    },
    {
      key: 'attemptId',
      header: 'Attempt',
      render: (row) => `#${row.attemptId?.attemptNumber || 1}`,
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
      key: 'breakdown',
      header: 'C / W / U',
      render: (row) => `${row.correctAnswers} / ${row.wrongAnswers} / ${row.unanswered}`,
    },
    {
      key: 'time',
      header: 'Time Taken',
      render: (row) => formatDurationLabel(row.attemptId?.timeTaken || 0),
    },
  ];

  const questionColumns = [
    {
      key: 'questionText',
      header: 'Question',
      render: (row, idx) => (
        <div>
          <strong>
            Q{idx + 1}. {row.questionText}
          </strong>
          <div className="tres-sub">{row.marks} marks</div>
        </div>
      ),
    },
    { key: 'correctCount', header: 'Correct' },
    { key: 'wrongCount', header: 'Wrong' },
    { key: 'unansweredCount', header: 'Skipped' },
    {
      key: 'accuracyPercent',
      header: 'Accuracy',
      render: (row) => (
        <Badge
          variant={
            row.accuracyPercent >= 70
              ? 'success'
              : row.accuracyPercent >= 40
              ? 'warning'
              : 'danger'
          }
        >
          {row.accuracyPercent}%
        </Badge>
      ),
    },
  ];

  return (
    <div className="tres-page">
      <div className="page-header">
        <div>
          <h1>Results &amp; Quiz Analytics</h1>
          <p>Review class rankings, question-wise accuracy, and export mark sheets.</p>
        </div>
        <div className="page-header__actions no-print">
          <Button variant="outline" disabled={!selectedQuizId} onClick={handleExportCsv}>
            <Download size={16} />
            Export CSV
          </Button>
          <Button variant="primary" disabled={!selectedQuizId} onClick={handlePrint}>
            <Printer size={16} />
            Print / PDF
          </Button>
        </div>
      </div>

      <Card className="no-print">
        <Select
          id="tres-quiz-select"
          label="Select Quiz to Inspect"
          value={selectedQuizId}
          onChange={handleSelectQuiz}
          placeholder="Choose a quiz..."
          options={quizzes.map((q) => ({
            value: q._id,
            label: `${q.title} (${q.status})`,
          }))}
        />
      </Card>

      {!selectedQuizId ? (
        <Card>
          <EmptyState
            title="No quiz selected"
            description="Create and publish a quiz first to analyze student results."
          />
        </Card>
      ) : isLoading ? (
        <Skeleton variant="card" count={4} />
      ) : (
        <div className="bento-grid">
          <div className="bento-span-3">
            <StatCard
              label="Total Attempts"
              value={summary.totalAttempts}
              icon={Users}
              tone="primary"
            />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="Average Score"
              value={`${summary.averagePercentage}%`}
              hint={`${summary.averageMarks} avg marks`}
              icon={Target}
              tone="accent"
            />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="Highest Score"
              value={summary.highestMarks}
              icon={Award}
              tone="primary"
            />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="Lowest Score"
              value={summary.lowestMarks}
              icon={BarChart2}
              tone="accent"
            />
          </div>

          <div className="bento-span-12">
            <BarChartCard
              title="Question-Wise Accuracy (%)"
              subtitle="Percentage of students answering each question correctly"
              data={questionChartData}
              xKey="label"
              barKey="accuracy"
              barLabel="Accuracy %"
            />
          </div>

          <div className="bento-span-12">
            <Card title="Leaderboard & Student Submissions">
              <Table
                columns={resultColumns}
                data={results}
                emptyTitle="No evaluated submissions yet"
              />
            </Card>
          </div>

          <div className="bento-span-12">
            <Card title="Question-Wise Breakdown">
              <Table
                columns={questionColumns}
                data={questionAccuracy}
                keyField="questionId"
                emptyTitle="No question stats available"
              />
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
