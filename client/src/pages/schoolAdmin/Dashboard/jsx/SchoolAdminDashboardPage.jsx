import {
  BookOpen,
  Building,
  ClipboardCheck,
  GraduationCap,
  Layers,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import BarChartCard from '../../../../components/charts/BarChartCard/BarChartCard';
import PieChartCard from '../../../../components/charts/PieChartCard/PieChartCard';
import Button from '../../../../components/ui/Button/Button';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import StatCard from '../../../../components/ui/StatCard/StatCard';
import { ROUTE_PATHS } from '../../../../routes/routePaths';
import { useSchoolAdminDashboard } from '../js/useSchoolAdminDashboard';
import '../css/SchoolAdminDashboardPage.css';

export default function SchoolAdminDashboardPage() {
  const { kpis, departmentPerformance, quizStatusCounts, isLoading } = useSchoolAdminDashboard();

  return (
    <div className="school-dash">
      <div className="page-header">
        <div>
          <h1>School Overview</h1>
          <p>Manage departments, faculty rosters, subjects, and academic performance.</p>
        </div>
        <div className="page-header__actions">
          <Link to={ROUTE_PATHS.SCHOOL_ADMIN_STRUCTURE}>
            <Button variant="primary">Academic Structure</Button>
          </Link>
          <Link to={ROUTE_PATHS.SCHOOL_ADMIN_TEACHERS}>
            <Button variant="outline">Onboard Teachers</Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <Skeleton variant="card" count={4} />
      ) : (
        <div className="bento-grid">
          <div className="bento-span-4">
            <StatCard
              label="Departments"
              value={kpis.departmentsCount}
              hint={`${kpis.classesCount} active classes`}
              icon={Building}
              tone="primary"
            />
          </div>
          <div className="bento-span-4">
            <StatCard
              label="Subjects"
              value={kpis.subjectsCount}
              hint="Mapped to classes & faculty"
              icon={BookOpen}
              tone="accent"
            />
          </div>
          <div className="bento-span-4">
            <StatCard
              label="Active Teachers"
              value={kpis.teachersCount}
              hint="Faculty members"
              icon={Users}
              tone="primary"
            />
          </div>
          <div className="bento-span-4">
            <StatCard
              label="Enrolled Students"
              value={kpis.studentsCount}
              hint="Across all divisions"
              icon={GraduationCap}
              tone="accent"
            />
          </div>
          <div className="bento-span-4">
            <StatCard
              label="Live Quizzes"
              value={kpis.activeQuizzesCount}
              hint="Currently open for students"
              icon={Layers}
              tone="primary"
            />
          </div>
          <div className="bento-span-4">
            <StatCard
              label="Total Attempts"
              value={kpis.totalAttemptsCount}
              hint="Evaluated & active sessions"
              icon={ClipboardCheck}
              tone="accent"
            />
          </div>

          <div className="bento-span-7 school-dash__chart-wide">
            <BarChartCard
              title="Department Average Percentage"
              subtitle="Average student scores across departments"
              data={departmentPerformance}
              xKey="department"
              barKey="avgPercentage"
              barLabel="Avg %"
            />
          </div>
          <div className="bento-span-5 school-dash__chart-narrow">
            <PieChartCard
              title="Quiz Status Breakdown"
              subtitle="Draft, published, and closed quizzes"
              data={quizStatusCounts}
            />
          </div>
        </div>
      )}
    </div>
  );
}
