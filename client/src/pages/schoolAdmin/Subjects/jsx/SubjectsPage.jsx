import { Edit3, Plus, Trash2 } from 'lucide-react';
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
import { useSubjects } from '../js/useSubjects';
import '../css/SubjectsPage.css';

export default function SubjectsPage() {
  const {
    subjects,
    meta,
    isLoading,
    departments,
    years,
    teachers,
    classes,
    search,
    setSearch,
    departmentFilter,
    setDepartmentFilter,
    setPage,
    modalOpen,
    setModalOpen,
    editingSubject,
    formState,
    setFormState,
    openCreate,
    openEdit,
    toggleArrayField,
    handleSubmit,
    isSaving,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    isDeleting,
  } = useSubjects();

  const columns = [
    {
      key: 'subjectName',
      header: 'Subject',
      render: (row) => (
        <div>
          <strong>{row.subjectName}</strong>
          <div className="subj-sub">{row.description || 'No description'}</div>
        </div>
      ),
    },
    { key: 'subjectCode', header: 'Code', render: (row) => <Badge variant="info">{row.subjectCode}</Badge> },
    {
      key: 'departmentId',
      header: 'Department / Year',
      render: (row) =>
        `${row.departmentId?.name || 'All'} ${row.yearId ? `· ${row.yearId.name}` : ''}`,
    },
    {
      key: 'teacherIds',
      header: 'Assigned',
      render: (row) => (
        <span className="subj-counts">
          {(row.teacherIds || []).length} Teachers · {(row.classIds || []).length} Classes
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="subj-actions">
          <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
            <Edit3 size={14} />
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => setDeleteTarget(row)}>
            <Trash2 size={14} />
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="subj-page">
      <div className="page-header">
        <div>
          <h1>Subjects</h1>
          <p>Create courses and link them to departments, teachers, and classes.</p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={18} />
          Add Subject
        </Button>
      </div>

      <Card>
        <div className="toolbar-row">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by subject name or code..."
          />
          <div className="toolbar-filters">
            <Select
              id="subj-dept-filter"
              value={departmentFilter}
              onChange={setDepartmentFilter}
              placeholder="All Departments"
              options={departments.map((d) => ({ value: d._id, label: d.name }))}
            />
          </div>
        </div>

        <Table columns={columns} data={subjects} isLoading={isLoading} emptyTitle="No subjects yet" />
        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </Card>

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingSubject ? 'Edit Subject' : 'Create Subject'}
        size="lg"
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          <Input
            id="subj-name"
            label="Subject Name"
            required
            placeholder="e.g. Data Structures & Algorithms"
            value={formState.subjectName}
            onChange={(e) => setFormState((p) => ({ ...p, subjectName: e.target.value }))}
          />
          <Input
            id="subj-code"
            label="Subject Code"
            required
            placeholder="e.g. MCA201"
            value={formState.subjectCode}
            onChange={(e) => setFormState((p) => ({ ...p, subjectCode: e.target.value }))}
          />
          <Select
            id="subj-dept"
            label="Department"
            placeholder="Optional..."
            value={formState.departmentId}
            onChange={(e) => setFormState((p) => ({ ...p, departmentId: e.target.value }))}
            options={departments.map((d) => ({ value: d._id, label: `${d.name} (${d.code})` }))}
          />
          <Select
            id="subj-year"
            label="Academic Year"
            placeholder="Optional..."
            value={formState.yearId}
            onChange={(e) => setFormState((p) => ({ ...p, yearId: e.target.value }))}
            options={years.map((y) => ({
              value: y._id,
              label: `${y.name} (${y.departmentId?.code || ''})`,
            }))}
          />
          <div className="form-grid__full">
            <Input
              id="subj-desc"
              as="textarea"
              label="Description"
              value={formState.description}
              onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="subj-checklist-box">
            <span className="subj-checklist-title">Assign Teachers</span>
            <div className="subj-checklist-scroll">
              {teachers.map((t) => (
                <label key={t._id} className="subj-check-item">
                  <input
                    type="checkbox"
                    checked={formState.teacherIds.includes(t._id)}
                    onChange={() => toggleArrayField('teacherIds', t._id)}
                  />
                  <span>{t.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="subj-checklist-box">
            <span className="subj-checklist-title">Map to Classes</span>
            <div className="subj-checklist-scroll">
              {classes.map((c) => (
                <label key={c._id} className="subj-check-item">
                  <input
                    type="checkbox"
                    checked={formState.classIds.includes(c._id)}
                    onChange={() => toggleArrayField('classIds', c._id)}
                  />
                  <span>{c.className}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-grid__full subj-modal-actions">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Save Subject
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Subject?"
        description={`Remove "${deleteTarget?.subjectName}"? Subjects linked to quizzes cannot be deleted.`}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
