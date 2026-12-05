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
import { useStudents } from '../js/useStudents';
import '../css/StudentsPage.css';

export default function StudentsPage() {
  const {
    students,
    meta,
    isLoading,
    classes,
    search,
    setSearch,
    classFilter,
    setClassFilter,
    setPage,
    modalOpen,
    setModalOpen,
    editingStudent,
    formState,
    setFormState,
    openCreate,
    openEdit,
    handleSubmit,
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
    csvClassId,
    setCsvClassId,
    selectedFile,
    setSelectedFile,
    importReport,
    handleDownloadTemplate,
    handleCsvImport,
    isImporting,
  } = useStudents();

  const classOptions = classes.map((c) => ({
    value: c._id,
    label: `${c.className} (Div ${c.division})`,
  }));

  const columns = [
    {
      key: 'name',
      header: 'Student',
      render: (row) => (
        <div>
          <strong>{row.name}</strong>
          <div className="students-sub">{row.email}</div>
        </div>
      ),
    },
    { key: 'rollNumber', header: 'Roll No.', render: (row) => row.rollNumber || '—' },
    {
      key: 'classId',
      header: 'Class',
      render: (row) =>
        row.classId ? `${row.classId.className} · Div ${row.classId.division}` : '—',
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
        <div className="students-actions">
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
    <div className="students-page">
      <div className="page-header">
        <div>
          <h1>Students Enrollment</h1>
          <p>Enroll students into classes individually or via bulk CSV import.</p>
        </div>
        <div className="page-header__actions">
          <Button variant="outline" onClick={() => setCsvModalOpen(true)}>
            <Upload size={16} />
            Bulk CSV Import
          </Button>
          <Button variant="primary" onClick={openCreate}>
            <Plus size={18} />
            Add Student
          </Button>
        </div>
      </div>

      <Card>
        <div className="toolbar-row">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name, email, or roll number..."
          />
          <div className="toolbar-filters">
            <Select
              id="students-class-filter"
              value={classFilter}
              onChange={setClassFilter}
              placeholder="All Classes"
              options={classOptions}
            />
          </div>
        </div>

        <Table
          columns={columns}
          data={students}
          isLoading={isLoading}
          emptyTitle="No students enrolled yet"
        />

        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </Card>

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingStudent ? 'Edit Student' : 'Enroll Student'}
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          <Input
            id="st-name"
            label="Full Name"
            required
            value={formState.name}
            onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
          />
          <Input
            id="st-email"
            type="email"
            label="Email Address"
            required
            disabled={Boolean(editingStudent)}
            value={formState.email}
            onChange={(e) => setFormState((p) => ({ ...p, email: e.target.value }))}
          />
          <Input
            id="st-roll"
            label="Roll Number"
            placeholder="e.g. MCA2601"
            value={formState.rollNumber}
            onChange={(e) => setFormState((p) => ({ ...p, rollNumber: e.target.value }))}
          />
          <Select
            id="st-class"
            label="Assign Class"
            required
            placeholder="Select class..."
            value={formState.classId}
            onChange={(e) => setFormState((p) => ({ ...p, classId: e.target.value }))}
            options={classOptions}
          />
          {!editingStudent ? (
            <div className="form-grid__full">
              <Input
                id="st-temp-pw"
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
                id="st-status"
                label="Status"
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
          <div className="form-grid__full students-modal-actions">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {editingStudent ? 'Save Changes' : 'Enroll Student'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={csvModalOpen}
        onOpenChange={setCsvModalOpen}
        title="Bulk CSV Student Import"
        subtitle="Upload CSV with columns: name, email, rollNumber"
        size="lg"
      >
        <div className="students-csv-stack">
          <div className="students-csv-template-bar">
            <span>Download sample CSV format</span>
            <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
              <Download size={14} />
              Download Template
            </Button>
          </div>

          <Select
            id="st-csv-class"
            label="Target Class for Imported Students"
            placeholder="Select target class..."
            value={csvClassId}
            onChange={(e) => setCsvClassId(e.target.value)}
            options={classOptions}
          />

          <FileUpload onFileSelect={setSelectedFile} />

          {importReport && (
            <div className="students-import-report">
              <div className="students-import-summary">
                <Badge variant="success">Imported: {importReport.importedCount}</Badge>
                <Badge variant={importReport.errorCount > 0 ? 'danger' : 'neutral'}>
                  Errors: {importReport.errorCount}
                </Badge>
              </div>
              {importReport.createdAccounts?.length > 0 && (
                <div className="students-import-list">
                  <strong>Generated Temporary Passwords:</strong>
                  {importReport.createdAccounts.map((acc) => (
                    <div key={acc.email} className="students-import-row">
                      <span>{acc.email}</span>
                      <code>{acc.temporaryPassword}</code>
                    </div>
                  ))}
                </div>
              )}
              {importReport.errors?.length > 0 && (
                <div className="students-import-errors">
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

          <div className="students-modal-actions">
            <Button variant="outline" onClick={() => setCsvModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              disabled={!selectedFile || !csvClassId}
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
        title="Reset Student Password?"
        description={`Generate a new temporary password for ${resetTarget?.email}?`}
        confirmLabel="Generate Temporary Password"
        variant="accent"
        isLoading={isResetting}
        onConfirm={confirmReset}
      />

      <Modal
        open={Boolean(credentialInfo)}
        onOpenChange={(open) => !open && setCredentialInfo(null)}
        title="Student Credentials"
        subtitle="Share these temporary credentials with the student."
        size="sm"
      >
        <div className="students-cred-box">
          <div>
            <span>Email</span>
            <strong>{credentialInfo?.email}</strong>
          </div>
          <div>
            <span>Temporary Password</span>
            <code className="students-cred-code">{credentialInfo?.temporaryPassword}</code>
          </div>
        </div>
        <div className="students-modal-actions">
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
