import { Building2, GraduationCap, KeyRound, Mail, Save, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import Avatar from '../../../../components/ui/Avatar/Avatar';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import Input from '../../../../components/ui/Input/Input';
import { ROUTE_PATHS } from '../../../../routes/routePaths';
import { formatDateTime } from '../../../../utils/formatDate';
import { useStudentProfile } from '../js/useStudentProfile';
import '../css/StudentProfilePage.css';

export default function StudentProfilePage() {
  const { user, name, setName, department, setDepartment, isSaving, handleSave } =
    useStudentProfile();

  return (
    <div className="sprofile-page">
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p>View your academic enrollment details and keep your account information up to date.</p>
        </div>
        <div className="page-header__actions">
          <Link to={ROUTE_PATHS.CHANGE_PASSWORD}>
            <Button variant="outline">
              <KeyRound size={16} />
              Change Password
            </Button>
          </Link>
        </div>
      </div>

      <div className="bento-grid">
        <div className="bento-span-5">
          <Card title="Academic Identity" subtitle="Assigned by your school administrator and teachers">
            <div className="sprofile-identity">
              <div className="sprofile-identity__header">
                <Avatar name={user?.name} size="lg" />
                <div>
                  <h2 className="sprofile-identity__name">{user?.name}</h2>
                  <div className="sprofile-identity__badges">
                    <Badge variant="info">Student</Badge>
                    {user?.rollNumber && <Badge variant="neutral">Roll: {user.rollNumber}</Badge>}
                  </div>
                </div>
              </div>

              <div className="sprofile-details">
                <div className="sprofile-detail-row">
                  <Mail size={16} />
                  <div>
                    <span className="sprofile-detail-label">Email Address</span>
                    <strong>{user?.email || '—'}</strong>
                  </div>
                </div>
                <div className="sprofile-detail-row">
                  <Building2 size={16} />
                  <div>
                    <span className="sprofile-detail-label">School</span>
                    <strong>
                      {user?.schoolId?.name
                        ? `${user.schoolId.name} (${user.schoolId.code || ''})`
                        : '—'}
                    </strong>
                  </div>
                </div>
                <div className="sprofile-detail-row">
                  <GraduationCap size={16} />
                  <div>
                    <span className="sprofile-detail-label">Assigned Class</span>
                    <strong>
                      {user?.classId
                        ? `${user.classId.className} · Sem ${user.classId.semester} · Div ${user.classId.division}`
                        : 'Unassigned'}
                    </strong>
                  </div>
                </div>
                <div className="sprofile-detail-row">
                  <UserCheck size={16} />
                  <div>
                    <span className="sprofile-detail-label">Last Sign-In</span>
                    <strong>{formatDateTime(user?.lastLoginAt)}</strong>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="bento-span-7">
          <Card
            title="Account Preferences"
            subtitle="Update your display name or department note"
          >
            <form className="sprofile-form" onSubmit={handleSave}>
              <Input
                id="student-profile-name"
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                id="student-profile-email"
                label="Email Address (Read-Only)"
                value={user?.email || ''}
                disabled
                helperText="Contact your teacher or school admin if your login email changes."
              />
              <Input
                id="student-profile-roll"
                label="Roll Number (Read-Only)"
                value={user?.rollNumber || 'Not set'}
                disabled
              />
              <Input
                id="student-profile-dept"
                label="Department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Computer Applications"
              />
              <div className="sprofile-form__actions">
                <Button type="submit" variant="primary" isLoading={isSaving}>
                  <Save size={16} />
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
