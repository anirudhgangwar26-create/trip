import { Award, CheckCircle2, Download, FileSpreadsheet, GraduationCap, Printer } from 'lucide-react';
import BarChartCard from '../../../../components/charts/BarChartCard/BarChartCard';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import StatCard from '../../../../components/ui/StatCard/StatCard';
import Table from '../../../../components/ui/Table/Table';
import { useSchoolReports } from '../js/useSchoolReports';
import '../css/SchoolReportsPage.css';

export default function SchoolReportsPage() {
  const { report, isLoading, exportCsv, printReport } = useSchoolReports();

  const columns = [
    { key: 'departmentName', header: 'Department' },
    { key: 'departmentCode', header: 'Code' },
    { key: 'studentCount', header: 'Students' },
    { key: 'attemptsEvaluated', header: 'Evaluated Attempts' },
    {
      key: 'avgPercentage',
      header: 'Average Score',
      render: (row) => <strong>{row.avgPercentage}%</strong>,
    },
  ];

  return (
    <div className="srep-page">
      <div className="page-header">
        <div>
          <h1>School Performance Reports</h1>
          <p>Department-level participation rates, evaluated submissions, and average scores.</p>
        </div>
        <div className="page-header__actions no-print">
          <Button variant="outline" onClick={exportCsv}>
            <Download size={16} />
            Export CSV
          </Button>
          <Button variant="primary" onClick={printReport}>
            <Printer size={16} />
            Print / Save PDF
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton variant="card" count={4} />
      ) : (
        <div className="bento-grid">
          <div className="bento-span-3">
            <StatCard
              label="Participation Rate"
              value={`${report.participationRate}%`}
              icon={Award}
              tone="primary"
            />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="Active Students"
              value={report.totalStudents}
              icon={GraduationCap}
              tone="accent"
            />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="Published Quizzes"
              value={report.totalQuizzes}
              icon={FileSpreadsheet}
              tone="primary"
            />
          </div>
          <div className="bento-span-3">
            <StatCard
              label="Evaluated Results"
              value={report.totalResults}
              icon={CheckCircle2}
              tone="accent"
            />
          </div>

          <div className="bento-span-12">
            <BarChartCard
              title="Average Score by Department (%)"
              data={report.departmentReport}
              xKey="departmentCode"
              barKey="avgPercentage"
              barLabel="Average %"
            />
          </div>

          <div className="bento-span-12">
            <Card title="Department Breakdown">
              <Table
                columns={columns}
                data={report.departmentReport}
                keyField="departmentName"
                emptyTitle="No department metrics yet"
              />
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
