import { Copy, Download, Edit3, KeyRound, Plus, Upload } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog/ConfirmDialog';
import FileUpload from '../../../../components/ui/FileUpload/FileUpload.jsx';
import Input from '../../../../components/ui/Input/Input';
import Modal from '../../../../components/ui/Modal/Modal';
import Pagination from '../../../../components/ui/Pagination/Pagination';
import SearchBar from '../../../../components/ui/SearchBar/SearchBar.jsx';
import Select from '../../../../components/ui/Select/Select';
import Table from '../../../../components/ui/Table/Table';
import { useTeachers } from '../js/useTeachers';
import '../css/TeachersPage.css';

export default function TeachersPage() {
  const {
    teachers,
    meta,
    isLoading,
    classes,
    subjects,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    setPage,
    formModalOpen,
    setFormModalOpen,
    editingTeacher,
    formState,
    setFormState,
    openCreate,
    openEdit,
    toggleSelection,
    handleSaveSubmit,
    isSaving,
    resetTarget,
    setResetTarget,
    confirmReset,
    isResetting,
    credentialInfo,
    setCredentialInfo,
    copyCredentials,
    csvModalOpen,
    setCsvModalOpen,
    selectedFile,
    setSelectedFile,
    importReport,
    handleDownloadTemplate,
    handleCsvImport,
    isImporting,
  } = useTeachers();

  const columns = [
    {
      key: 'name',
      header: 'Teacher',
      render: (row) => (
        <div>
          <strong>{row.name}</strong>
          <div className="teachers-sub">{row.email}</div>
        </div>
      ),
    },
    { key: 'employeeId', header: 'Employee ID', render: (row) => row.employeeId || '—' },
    { key: 'department', header: 'Department', render: (row) => row.department || '—' },
    {
      key: 'assigned',
      header: 'Classes & Subjects',
      render: (row) => (
        <span className="teachers-sub">
          {(row.assignedClasses || []).length} Classes · {(row.assignedSubjects || []).length}{' '}
          Subjects
        </span>
      ),
    },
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
        <div className="teachers-actions">
          <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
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
    <div className="teachers-page">
      <div className="page-header">
        <div>
          <h1>Teachers Management</h1>
          <p>Onboard faculty individually or via bulk CSV upload with temporary credentials.</p>
        </div>
        <div className="page-header__actions">
          <Button variant="outline" onClick={() => setCsvModalOpen(true)}>
            <Upload size={16} />
            Bulk CSV Import
          </Button>
          <Button variant="primary" onClick={openCreate}>
            <Plus size={18} />
            Add Teacher
          </Button>
        </div>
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
              id="teachers-status-filter"
              value={statusFilter}
              onChange={setStatusFilter}
              placeholder="All Statuses"
              options={[
                { value: 'true', label: 'Active Only' },
                { value: 'false', label: 'Inactive Only' },
              ]}
            />
          </div>
        </div>

        <Table
          columns={columns}
          data={teachers}
          isLoading={isLoading}
          emptyTitle="No teachers onboarded yet"
        />

        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </Card>

      <Modal
        open={formModalOpen}
        onOpenChange={setFormModalOpen}
        title={editingTeacher ? 'Edit Teacher' : 'Onboard Teacher'}
        size="lg"
      >
        <form className="form-grid" onSubmit={handleSaveSubmit}>
          <Input
            id="t-name"
            label="Full Name"
            required
            value={formState.name}
            onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
          />
          <Input
            id="t-email"
            type="email"
            label="Email Address"
            required
            disabled={Boolean(editingTeacher)}
            value={formState.email}
            onChange={(e) => setFormState((p) => ({ ...p, email: e.target.value }))}
          />
          <Input
            id="t-emp"
            label="Employee ID"
            value={formState.employeeId}
            onChange={(e) => setFormState((p) => ({ ...p, employeeId: e.target.value }))}
          />
          <Input
            id="t-dept"
            label="Department Name"
            value={formState.department}
            onChange={(e) => setFormState((p) => ({ ...p, department: e.target.value }))}
          />
          {!editingTeacher ? (
            <div className="form-grid__full">
              <Input
                id="t-temp-pw"
                label="Custom Temporary Password (optional)"
                placeholder="Leave blank to auto-generate"
                value={formState.temporaryPassword}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, temporaryPassword: e.target.value }))
                }
              />
            </div>
          ) : (
            <div className="form-grid__full">
              <Select
                id="t-status"
                label="Account Status"
                value={String(formState.isActive)}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, isActive: e.target.value === 'true' }))
                }
                options={[
                  { value: 'true', label: 'Active' },
                  { value: 'false', label: 'Inactive' },
                ]}
              />
            </div>
          )}

          <div className="teachers-checklist-box">
            <span className="teachers-checklist-title">Assign Classes</span>
            <div className="teachers-checklist-scroll">
              {classes.map((c) => (
                <label key={c._id} className="teachers-check-item">
                  <input
                    type="checkbox"
                    checked={formState.classIds.includes(c._id)}
                    onChange={() => toggleSelection('classIds', c._id)}
                  />
                  <span>{c.className}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="teachers-checklist-box">
            <span className="teachers-checklist-title">Assign Subjects</span>
            <div className="teachers-checklist-scroll">
              {subjects.map((s) => (
                <label key={s._id} className="teachers-check-item">
                  <input
                    type="checkbox"
                    checked={formState.subjectIds.includes(s._id)}
                    onChange={() => toggleSelection('subjectIds', s._id)}
                  />
                  <span>
                    {s.subjectName} ({s.subjectCode})
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-grid__full teachers-modal-actions">
            <Button variant="outline" onClick={() => setFormModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {editingTeacher ? 'Save Changes' : 'Create Teacher'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={csvModalOpen}
        onOpenChange={setCsvModalOpen}
        title="Bulk CSV Teacher Import"
        subtitle="Upload a CSV with columns: name, email, employeeId, department"
        size="lg"
      >
        <div className="teachers-csv-stack">
          <div className="teachers-csv-template-bar">
            <span>Need the exact CSV format?</span>
            <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
              <Download size={14} />
              Download CSV Template
            </Button>
          </div>

          <FileUpload onFileSelect={setSelectedFile} />

          {importReport && (
            <div className="teachers-import-report">
              <div className="teachers-import-summary">
                <Badge variant="success">Imported: {importReport.importedCount}</Badge>
                <Badge variant={importReport.errorCount > 0 ? 'danger' : 'neutral'}>
                  Errors: {importReport.errorCount}
                </Badge>
              </div>
              {importReport.createdAccounts?.length > 0 && (
                <div className="teachers-import-list">
                  <strong>Generated Temporary Passwords:</strong>
                  {importReport.createdAccounts.map((acc) => (
                    <div key={acc.email} className="teachers-import-row">
                      <span>{acc.email}</span>
                      <code>{acc.temporaryPassword}</code>
                    </div>
                  ))}
                </div>
              )}
              {importReport.errors?.length > 0 && (
                <div className="teachers-import-errors">
                  <strong>Row Errors:</strong>
                  {importReport.errors.map((err, idx) => (
                    <div key={idx}>
                      Row {err.row}: {err.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="teachers-modal-actions">
            <Button variant="outline" onClick={() => setCsvModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              disabled={!selectedFile}
              isLoading={isImporting}
              onClick={handleCsvImport}
            >
              Upload &amp; Import
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(resetTarget)}
        onOpenChange={(open) => !open && setResetTarget(null)}
        title="Reset Teacher Password?"
        description={`Generate a new temporary password for ${resetTarget?.email}?`}
        confirmLabel="Generate Temporary Password"
        variant="accent"
        isLoading={isResetting}
        onConfirm={confirmReset}
      />

      <Modal
        open={Boolean(credentialInfo)}
        onOpenChange={(open) => !open && setCredentialInfo(null)}
        title="Teacher Credentials"
        subtitle="Share these temporary credentials securely with the teacher."
        size="sm"
      >
        <div className="teachers-cred-box">
          <div>
            <span>Email</span>
            <strong>{credentialInfo?.email}</strong>
          </div>
          <div>
            <span>Temporary Password</span>
            <code className="teachers-cred-code">{credentialInfo?.temporaryPassword}</code>
          </div>
        </div>
        <div className="teachers-modal-actions">
          <Button variant="outline" onClick={copyCredentials}>
            <Copy size={14} />
            Copy
          </Button>
          <Button variant="primary" onClick={() => setCredentialInfo(null)}>
            Done
          </Button>
        </div>
      </Modal>
    </div>
  );
}
