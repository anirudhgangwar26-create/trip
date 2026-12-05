import Badge from '../../../../components/ui/Badge/Badge';
import Card from '../../../../components/ui/Card/Card';
import Pagination from '../../../../components/ui/Pagination/Pagination';
import Select from '../../../../components/ui/Select/Select';
import Table from '../../../../components/ui/Table/Table';
import { formatDateTime } from '../../../../utils/formatDate';
import { useAuditLogs } from '../js/useAuditLogs';
import '../css/AuditLogsPage.css';

export default function AuditLogsPage() {
  const {
    logs,
    meta,
    isLoading,
    schools,
    schoolId,
    setSchoolId,
    entity,
    setEntity,
    action,
    setAction,
    setPage,
  } = useAuditLogs();

  const columns = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (row) => <span className="audit-time">{formatDateTime(row.timestamp)}</span>,
    },
    {
      key: 'userId',
      header: 'Actor',
      render: (row) =>
        row.userId ? (
          <div>
            <strong>{row.userId.name}</strong>
            <div className="audit-sub">
              {row.userId.email} ({row.userId.role})
            </div>
          </div>
        ) : (
          'System'
        ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <Badge
          variant={
            row.action === 'LOGIN_FAILED' || row.action === 'DELETE'
              ? 'danger'
              : row.action === 'LOGIN'
              ? 'info'
              : 'neutral'
          }
        >
          {row.action}
        </Badge>
      ),
    },
    { key: 'entity', header: 'Entity' },
    {
      key: 'schoolId',
      header: 'School',
      render: (row) => (row.schoolId ? `${row.schoolId.name} (${row.schoolId.code})` : 'Platform'),
    },
    {
      key: 'ipAddress',
      header: 'IP Address',
      render: (row) => <span className="audit-ip">{row.ipAddress || '—'}</span>,
    },
  ];

  return (
    <div className="audit-page">
      <div className="page-header">
        <div>
          <h1>Security &amp; Audit Logs</h1>
          <p>Inspect authentication events, account provisioning, and administrative mutations.</p>
        </div>
      </div>

      <Card>
        <div className="toolbar-row">
          <div className="toolbar-filters">
            <Select
              id="audit-school"
              value={schoolId}
              onChange={setSchoolId}
              placeholder="All Schools"
              options={schools.map((s) => ({ value: s._id, label: `${s.name} (${s.code})` }))}
            />
            <Select
              id="audit-entity"
              value={entity}
              onChange={setEntity}
              placeholder="All Entities"
              options={[
                { value: 'User', label: 'User / Auth' },
                { value: 'School', label: 'School' },
                { value: 'SchoolAdmin', label: 'School Admin' },
                { value: 'Teacher', label: 'Teacher' },
                { value: 'Student', label: 'Student' },
                { value: 'Quiz', label: 'Quiz' },
                { value: 'Department', label: 'Department' },
              ]}
            />
            <Select
              id="audit-action"
              value={action}
              onChange={setAction}
              placeholder="All Actions"
              options={[
                { value: 'LOGIN', label: 'LOGIN' },
                { value: 'LOGIN_FAILED', label: 'LOGIN_FAILED' },
                { value: 'CREATE', label: 'CREATE' },
                { value: 'UPDATE', label: 'UPDATE' },
                { value: 'DELETE', label: 'DELETE' },
                { value: 'RESET_PASSWORD', label: 'RESET_PASSWORD' },
                { value: 'BULK_IMPORT', label: 'BULK_IMPORT' },
              ]}
            />
          </div>
        </div>

        <Table
          columns={columns}
          data={logs}
          isLoading={isLoading}
          emptyTitle="No audit logs matched"
          emptyDescription="Try clearing one of the active filters."
        />

        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </Card>
    </div>
  );
}
