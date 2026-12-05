import { Route, Routes } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout/DashboardLayout.jsx';
import ChangePasswordPage from '../pages/ChangePassword';
import LandingPage from '../pages/Landing';
import LoginPage from '../pages/Login';
import NotFoundPage from '../pages/NotFound';
import AdminAnnouncementsPage from '../pages/admin/Announcements';
import AuditLogsPage from '../pages/admin/AuditLogs';
import AdminDashboardPage from '../pages/admin/Dashboard';
import FaqsPage from '../pages/admin/Faqs';
import SchoolAdminsPage from '../pages/admin/SchoolAdmins';
import SchoolsPage from '../pages/admin/Schools';
import SiteContentPage from '../pages/admin/SiteContent';
import AcademicStructurePage from '../pages/schoolAdmin/AcademicStructure';
import SchoolAnnouncementsPage from '../pages/schoolAdmin/Announcements';
import SchoolAdminDashboardPage from '../pages/schoolAdmin/Dashboard';
import SchoolReportsPage from '../pages/schoolAdmin/Reports';
import SchoolProfilePage from '../pages/schoolAdmin/SchoolProfile';
import SubjectsPage from '../pages/schoolAdmin/Subjects';
import TeachersPage from '../pages/schoolAdmin/Teachers';
import StudentDashboardPage from '../pages/student/Dashboard';
import StudentFeedbackPage from '../pages/student/Feedback';
import StudentHistoryPage from '../pages/student/History';
import NotificationsPage from '../pages/student/Notifications';
import StudentProfilePage from '../pages/student/Profile';
import StudentQuizListPage from '../pages/student/QuizList';
import QuizPlayerPage from '../pages/student/QuizPlayer';
import StudentResultPage from '../pages/student/Result';
import TeacherAnnouncementsPage from '../pages/teacher/Announcements';
import TeacherDashboardPage from '../pages/teacher/Dashboard';
import TeacherFeedbackPage from '../pages/teacher/Feedback';
import MyQuizzesPage from '../pages/teacher/MyQuizzes';
import QuestionBankPage from '../pages/teacher/QuestionBank';
import QuizBuilderPage from '../pages/teacher/QuizBuilder';
import TeacherResultsPage from '../pages/teacher/Results';
import StudentsPage from '../pages/teacher/Students';
import { USER_ROLES } from '../utils/constants';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import { ROUTE_PATHS } from './routePaths';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTE_PATHS.LANDING} element={<LandingPage />} />
      <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />

      <Route element={<ProtectedRoute allowMustChangePassword />}>
        <Route path={ROUTE_PATHS.CHANGE_PASSWORD} element={<ChangePasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* Platform Admin */}
          <Route element={<RoleRoute allowedRoles={[USER_ROLES.ADMIN]} />}>
            <Route path={ROUTE_PATHS.ADMIN_DASHBOARD} element={<AdminDashboardPage />} />
            <Route path={ROUTE_PATHS.ADMIN_SCHOOLS} element={<SchoolsPage />} />
            <Route path={ROUTE_PATHS.ADMIN_SCHOOL_ADMINS} element={<SchoolAdminsPage />} />
            <Route path={ROUTE_PATHS.ADMIN_SITE_CONTENT} element={<SiteContentPage />} />
            <Route path={ROUTE_PATHS.ADMIN_FAQS} element={<FaqsPage />} />
            <Route path={ROUTE_PATHS.ADMIN_ANNOUNCEMENTS} element={<AdminAnnouncementsPage />} />
            <Route path={ROUTE_PATHS.ADMIN_AUDIT_LOGS} element={<AuditLogsPage />} />
          </Route>

          {/* School Admin */}
          <Route element={<RoleRoute allowedRoles={[USER_ROLES.SCHOOL_ADMIN]} />}>
            <Route path={ROUTE_PATHS.SCHOOL_ADMIN_DASHBOARD} element={<SchoolAdminDashboardPage />} />
            <Route path={ROUTE_PATHS.SCHOOL_ADMIN_STRUCTURE} element={<AcademicStructurePage />} />
            <Route path={ROUTE_PATHS.SCHOOL_ADMIN_SUBJECTS} element={<SubjectsPage />} />
            <Route path={ROUTE_PATHS.SCHOOL_ADMIN_TEACHERS} element={<TeachersPage />} />
            <Route path={ROUTE_PATHS.SCHOOL_ADMIN_ANNOUNCEMENTS} element={<SchoolAnnouncementsPage />} />
            <Route path={ROUTE_PATHS.SCHOOL_ADMIN_REPORTS} element={<SchoolReportsPage />} />
            <Route path={ROUTE_PATHS.SCHOOL_ADMIN_PROFILE} element={<SchoolProfilePage />} />
          </Route>

          {/* Teacher */}
          <Route element={<RoleRoute allowedRoles={[USER_ROLES.TEACHER]} />}>
            <Route path={ROUTE_PATHS.TEACHER_DASHBOARD} element={<TeacherDashboardPage />} />
            <Route path={ROUTE_PATHS.TEACHER_STUDENTS} element={<StudentsPage />} />
            <Route path={ROUTE_PATHS.TEACHER_QUESTION_BANK} element={<QuestionBankPage />} />
            <Route path={ROUTE_PATHS.TEACHER_QUIZ_BUILDER} element={<QuizBuilderPage />} />
            <Route path={ROUTE_PATHS.TEACHER_QUIZZES} element={<MyQuizzesPage />} />
            <Route path={ROUTE_PATHS.TEACHER_RESULTS} element={<TeacherResultsPage />} />
            <Route path={ROUTE_PATHS.TEACHER_FEEDBACK} element={<TeacherFeedbackPage />} />
            <Route path={ROUTE_PATHS.TEACHER_ANNOUNCEMENTS} element={<TeacherAnnouncementsPage />} />
          </Route>

          {/* Student */}
          <Route element={<RoleRoute allowedRoles={[USER_ROLES.STUDENT]} />}>
            <Route path={ROUTE_PATHS.STUDENT_DASHBOARD} element={<StudentDashboardPage />} />
            <Route path={ROUTE_PATHS.STUDENT_QUIZZES} element={<StudentQuizListPage />} />
            <Route path={ROUTE_PATHS.STUDENT_RESULT} element={<StudentResultPage />} />
            <Route path={ROUTE_PATHS.STUDENT_HISTORY} element={<StudentHistoryPage />} />
            <Route path={ROUTE_PATHS.STUDENT_FEEDBACK} element={<StudentFeedbackPage />} />
            <Route path={ROUTE_PATHS.STUDENT_NOTIFICATIONS} element={<NotificationsPage />} />
            <Route path={ROUTE_PATHS.STUDENT_PROFILE} element={<StudentProfilePage />} />
          </Route>
        </Route>

        {/* Distraction-free full-screen Quiz Player for Students */}
        <Route element={<RoleRoute allowedRoles={[USER_ROLES.STUDENT]} />}>
          <Route path={ROUTE_PATHS.STUDENT_QUIZ_PLAYER} element={<QuizPlayerPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
