import { Copy, Edit3, KeyRound, Plus } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog/ConfirmDialog';
import Input from '../../../../components/ui/Input/Input';
import Modal from '../../../../components/ui/Modal/Modal';
import Pagination from '../../../../components/ui/Pagination/Pagination';
import SearchBar from '../../../../components/ui/SearchBar/SearchBar.jsx';
import Select from '../../../../components/ui/Select/Select';
import Table from '../../../../components/ui/Table/Table';
import { useSchoolAdmins } from '../js/useSchoolAdmins';
import '../css/SchoolAdminsPage.css';

export default function SchoolAdminsPage() {
  const {
    admins,
    meta,
    isLoading,
    schools,
    search,
    setSearch,
    schoolFilter,
    setSchoolFilter,
    setPage,
    createOpen,
    setCreateOpen,
    register,
    errors,
    onCreateSubmit,
    isCreating,
    editTarget,
    setEditTarget,
    editValues,
    setEditValues,
    openEditModal,
    handleEditSubmit,
    isUpdating,
    resetTarget,
    setResetTarget,
    confirmReset,
    isResetting,
    credentialInfo,
    setCredentialInfo,
    copyCredentials,
  } = useSchoolAdmins();

  const schoolOptions = schools.map((s) => ({ value: s._id, label: `${s.name} (${s.code})` }));

  const columns = [
    {
      key: 'name',
      header: 'Administrator',
      render: (row) => (
        <div>
          <strong>{row.name}</strong>
          <div className="sa-sub">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'schoolId',
      header: 'School',
      render: (row) =>
        row.schoolId ? (
          <div>
            <span>{row.schoolId.name}</span>
            <div className="sa-sub">{row.schoolId.code}</div>
          </div>
        ) : (
          '—'
        ),
    },
    { key: 'employeeId', header: 'Employee ID', render: (row) => row.employeeId || '—' },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="sa-actions">
          <Button variant="outline" size="sm" onClick={() => openEditModal(row)}>
            <Edit3 size={14} />
            Edit
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setResetTarget(row)}>
            <KeyRound size={14} />
            Reset Password
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="sa-page">
      <div className="page-header">
        <div>
          <h1>School Admins</h1>
          <p>Assign institutional administrators to manage school structures and teachers.</p>
        </div>
        <Button variant="primary" onClick={() => setCreateOpen(true)}>
          <Plus size={18} />
          Add School Admin
        </Button>
      </div>

      <Card>
        <div className="toolbar-row">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name, email, or employee ID..."
          />
          <div className="toolbar-filters">
            <Select
              id="sa-school-filter"
              value={schoolFilter}
              onChange={setSchoolFilter}
              placeholder="All Schools"
              options={schoolOptions}
            />
          </div>
        </div>

        <Table
          columns={columns}
          data={admins}
          isLoading={isLoading}
          emptyTitle="No school admins provisioned"
          emptyDescription="Create a School Admin account and assign them to an active school."
        />

        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </Card>

      <Modal
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Provision School Admin"
        subtitle="Generates a one-time temporary password required to be changed at first login."
      >
        <form className="form-grid" onSubmit={onCreateSubmit} noValidate>
          <div className="form-grid__full">
            <Select
              id="sa-school"
              label="Target School"
              placeholder="Select a school..."
              options={schoolOptions}
              error={errors.schoolId?.message}
              {...register('schoolId')}
            />
          </div>
          <Input
            id="sa-name"
            label="Full Name"
            placeholder="Dr. Rajesh Verma"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            id="sa-email"
            type="email"
            label="Email Address"
            placeholder="admin@school.edu"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            id="sa-emp"
            label="Employee ID (optional)"
            placeholder="ADM-101"
            error={errors.employeeId?.message}
            {...register('employeeId')}
          />
          <Input
            id="sa-temp-pw"
            label="Custom Temp Password (optional)"
            placeholder="Leave blank to auto-generate"
            error={errors.temporaryPassword?.message}
            {...register('temporaryPassword')}
          />
          <div className="form-grid__full sa-modal-actions">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isCreating}>
              Create School Admin
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(editTarget)}
        onOpenChange={(open) => !open && setEditTarget(null)}
        title="Edit School Admin"
      >
        <form className="form-grid" onSubmit={handleEditSubmit}>
          <Input
            id="edit-sa-name"
            label="Full Name"
            value={editValues.name}
            onChange={(e) => setEditValues((prev) => ({ ...prev, name: e.target.value }))}
          />
          <Input
            id="edit-sa-emp"
            label="Employee ID"
            value={editValues.employeeId}
            onChange={(e) => setEditValues((prev) => ({ ...prev, employeeId: e.target.value }))}
          />
          <Input
            id="edit-sa-dept"
            label="Department"
            value={editValues.department}
            onChange={(e) => setEditValues((prev) => ({ ...prev, department: e.target.value }))}
          />
          <Select
            id="edit-sa-status"
            label="Account Status"
            value={String(editValues.isActive)}
            onChange={(e) =>
              setEditValues((prev) => ({ ...prev, isActive: e.target.value === 'true' }))
            }
            options={[
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' },
            ]}
          />
          <div className="form-grid__full sa-modal-actions">
            <Button variant="outline" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isUpdating}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(resetTarget)}
        onOpenChange={(open) => !open && setResetTarget(null)}
        title="Reset School Admin Password?"
        description={`This generates a fresh temporary password for ${resetTarget?.email} and forces a password change at next login.`}
        confirmLabel="Generate Temporary Password"
        variant="accent"
        isLoading={isResetting}
        onConfirm={confirmReset}
      />

      <Modal
        open={Boolean(credentialInfo)}
        onOpenChange={(open) => !open && setCredentialInfo(null)}
        title="Temporary Credentials Ready"
        subtitle="Share these credentials securely. They will not be displayed again."
        size="sm"
      >
        <div className="sa-cred-box">
          <div className="sa-cred-row">
            <span>Email</span>
            <strong>{credentialInfo?.email}</strong>
          </div>
          <div className="sa-cred-row">
            <span>Temporary Password</span>
            <code className="sa-cred-code">{credentialInfo?.temporaryPassword}</code>
          </div>
        </div>
        <div className="sa-modal-actions">
          <Button variant="outline" onClick={copyCredentials}>
            <Copy size={15} />
            Copy Credentials
          </Button>
          <Button variant="primary" onClick={() => setCredentialInfo(null)}>
            Done
          </Button>
        </div>
      </Modal>
    </div>
  );
}
