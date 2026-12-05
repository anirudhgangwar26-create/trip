import {
  Building2,
  ClipboardCheck,
  FileQuestion,
  GraduationCap,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import BarChartCard from '../../../../components/charts/BarChartCard/BarChartCard';
import LineChartCard from '../../../../components/charts/LineChartCard/LineChartCard';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import SearchBar from '../../../../components/ui/SearchBar/SearchBar.jsx';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import StatCard from '../../../../components/ui/StatCard/StatCard';
import { ROUTE_PATHS } from '../../../../routes/routePaths';
import { useAdminDashboard } from '../js/useAdminDashboard';
import '../css/AdminDashboardPage.css';

export default function AdminDashboardPage() {
  const {
    kpis,
    schoolBreakdown,
    recentTrend,
    isLoading,
    searchTerm,
    setSearchTerm,
    debouncedSearch,
    searchResults,
    isSearching,
  } = useAdminDashboard();

  return (
    <div className="admin-dash">
      <div className="page-header">
        <div>
          <h1>Platform Overview</h1>
          <p>Monitor partner schools, institutional admins, and live assessment volume.</p>
        </div>
        <div className="page-header__actions">
          <Link to={ROUTE_PATHS.ADMIN_SCHOOLS}>
            <Button variant="primary">Manage Schools</Button>
          </Link>
          <Link to={ROUTE_PATHS.ADMIN_SCHOOL_ADMINS}>
            <Button variant="outline">School Admins</Button>
          </Link>
        </div>
      </div>

      <Card
        title="Global Platform Search"
        subtitle="Search across schools, users, and published quizzes"
        className="admin-dash__search-card"
      >
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Search school name/code, user email, or quiz title..."
        />
        {debouncedSearch.trim().length >= 2 && (
          <div className="admin-dash__search-results">
            {isSearching ? (
              <Skeleton count={2} />
            ) : (
              <div className="admin-dash__search-cols">
                <div>
                  <h4 className="admin-dash__search-heading">
                    Schools ({searchResults?.schools?.length || 0})
                  </h4>
                  {(searchResults?.schools || []).map((s) => (
                    <div key={s._id} className="admin-dash__search-item">
                      <span>{s.name}</span>
                      <Badge variant={s.isActive ? 'success' : 'neutral'}>{s.code}</Badge>
                    </div>
                  ))}
                </div>
                <div>
                  <h4 className="admin-dash__search-heading">
                    Users ({searchResults?.users?.length || 0})
                  </h4>
                  {(searchResults?.users || []).map((u) => (
                    <div key={u._id} className="admin-dash__search-item">
                      <span>{u.name}</span>
                      <Badge variant="info">{u.role}</Badge>
                    </div>
                  ))}
                </div>
                <div>
                  <h4 className="admin-dash__search-heading">
                    Quizzes ({searchResults?.quizzes?.length || 0})
                  </h4>
                  {(searchResults?.quizzes || []).map((q) => (
                    <div key={q._id} className="admin-dash__search-item">
                      <span>{q.title}</span>
                      <Badge variant="neutral">{q.status}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      {isLoading ? (
        <Skeleton variant="card" count={4} />
      ) : (
        <div className="bento-grid">
          <div className="bento-span-4">
            <StatCard
              label="Total Schools"
              value={kpis.totalSchools}
              hint={`${kpis.activeSchools} active institutions`}
              icon={Building2}
              tone="primary"
            />
          </div>
          <div className="bento-span-4">
            <StatCard
              label="School Admins"
              value={kpis.totalSchoolAdmins}
              hint="Institutional controllers"
              icon={ShieldCheck}
              tone="accent"
            />
          </div>
          <div className="bento-span-4">
            <StatCard
              label="Active Teachers"
              value={kpis.totalTeachers}
              hint="Across all partner campuses"
              icon={Users}
              tone="primary"
            />
          </div>
          <div className="bento-span-4">
            <StatCard
              label="Enrolled Students"
              value={kpis.totalStudents}
              hint="Verified class rosters"
              icon={GraduationCap}
              tone="accent"
            />
          </div>
          <div className="bento-span-4">
            <StatCard
              label="Total Quizzes"
              value={kpis.totalQuizzes}
              hint="Created across schools"
              icon={FileQuestion}
              tone="primary"
            />
          </div>
          <div className="bento-span-4">
            <StatCard
              label="Total Attempts"
              value={kpis.totalAttempts}
              hint="Server-tracked sessions"
              icon={ClipboardCheck}
              tone="accent"
            />
          </div>

          <div className="bento-span-6">
            <BarChartCard
              title="Attempts by School"
              subtitle="Top institutions by assessment participation"
              data={schoolBreakdown}
              xKey="school"
              barKey="attempts"
              barLabel="Attempts"
            />
          </div>
          <div className="bento-span-6">
            <LineChartCard
              title="Daily Assessment Activity"
              subtitle="Recent attempts trend across the platform"
              data={recentTrend}
              xKey="date"
              lineKey="attempts"
              lineLabel="Attempts"
            />
          </div>
        </div>
      )}
    </div>
  );
}
