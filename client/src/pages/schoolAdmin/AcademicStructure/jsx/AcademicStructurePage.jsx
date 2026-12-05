import { ChevronDown, ChevronRight, Edit3, FolderTree, Plus, Trash2, Users } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog/ConfirmDialog';
import EmptyState from '../../../../components/ui/EmptyState/EmptyState';
import Input from '../../../../components/ui/Input/Input';
import Modal from '../../../../components/ui/Modal/Modal';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import { useAcademicStructure } from '../js/useAcademicStructure';
import '../css/AcademicStructurePage.css';

export default function AcademicStructurePage() {
  const {
    departments,
    years,
    divisions,
    classes,
    teachers,
    isLoading,
    isDeptExpanded,
    toggleDept,
    modalState,
    setModalState,
    formState,
    setFormState,
    openModal,
    handleSaveSubmit,
    isSaving,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    isDeleting,
    assignClassTarget,
    setAssignClassTarget,
    selectedTeacherIds,
    openAssignTeachers,
    toggleTeacherSelection,
    saveAssignedTeachers,
    isAssigning,
  } = useAcademicStructure();

  return (
    <div className="struct-page">
      <div className="page-header">
        <div>
          <h1>Academic Structure</h1>
          <p>Build your school’s hierarchy: Department → Year → Division → Class.</p>
        </div>
        <Button variant="primary" onClick={() => openModal({ level: 'department' })}>
          <Plus size={18} />
          Add Department
        </Button>
      </div>

      {isLoading ? (
        <Skeleton variant="card" count={3} />
      ) : departments.length === 0 ? (
        <Card>
          <EmptyState
            icon={FolderTree}
            title="No departments configured"
            description="Create your first department to begin adding academic years, divisions, and classes."
            action={
              <Button variant="primary" onClick={() => openModal({ level: 'department' })}>
                Add First Department
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="struct-tree">
          {departments.map((dept) => {
            const deptYears = years.filter(
              (y) => String(y.departmentId?._id || y.departmentId) === String(dept._id)
            );
            const expanded = isDeptExpanded(dept._id);

            return (
              <Card key={dept._id} className="struct-dept-card">
                <div className="struct-dept-head">
                  <button
                    type="button"
                    className="struct-dept-toggle"
                    onClick={() => toggleDept(dept._id)}
                  >
                    {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    <strong>{dept.name}</strong>
                    <Badge variant="info">{dept.code}</Badge>
                  </button>

                  <div className="struct-node-actions">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => openModal({ level: 'year', departmentId: dept._id })}
                    >
                      <Plus size={14} />
                      Add Year
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openModal({ level: 'department', mode: 'edit', item: dept })}
                    >
                      <Edit3 size={14} />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setDeleteTarget({ level: 'department', item: dept })}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>

                {expanded && (
                  <div className="struct-years-list">
                    {deptYears.length === 0 ? (
                      <p className="struct-empty-hint">No academic years added in {dept.name} yet.</p>
                    ) : (
                      deptYears.map((yr) => {
                        const yrDivisions = divisions.filter(
                          (d) => String(d.yearId?._id || d.yearId) === String(yr._id)
                        );
                        return (
                          <div key={yr._id} className="struct-year-block">
                            <div className="struct-year-head">
                              <div>
                                <strong>{yr.name}</strong>
                                <span className="struct-meta"> (Order {yr.order})</span>
                              </div>
                              <div className="struct-node-actions">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openModal({ level: 'division', yearId: yr._id })}
                                >
                                  <Plus size={14} />
                                  Add Division
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openModal({ level: 'year', mode: 'edit', item: yr })}
                                >
                                  <Edit3 size={14} />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeleteTarget({ level: 'year', item: yr })}
                                >
                                  <Trash2 size={14} />
                                </Button>
                              </div>
                            </div>

                            <div className="struct-divisions-grid">
                              {yrDivisions.length === 0 ? (
                                <p className="struct-empty-hint">No divisions under {yr.name}.</p>
                              ) : (
                                yrDivisions.map((div) => {
                                  const divClasses = classes.filter(
                                    (c) => String(c.divisionId?._id || c.divisionId) === String(div._id)
                                  );
                                  return (
                                    <div key={div._id} className="struct-division-card">
                                      <div className="struct-division-head">
                                        <span className="struct-division-title">
                                          Division {div.name}
                                        </span>
                                        <div className="struct-node-actions">
                                          <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={() =>
                                              openModal({
                                                level: 'class',
                                                departmentId: dept._id,
                                                yearId: yr._id,
                                                divisionId: div._id,
                                              })
                                            }
                                          >
                                            <Plus size={13} />
                                            Class
                                          </Button>
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                              openModal({
                                                level: 'division',
                                                mode: 'edit',
                                                item: div,
                                              })
                                            }
                                          >
                                            <Edit3 size={13} />
                                          </Button>
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                              setDeleteTarget({ level: 'division', item: div })
                                            }
                                          >
                                            <Trash2 size={13} />
                                          </Button>
                                        </div>
                                      </div>

                                      <div className="struct-classes-list">
                                        {divClasses.length === 0 ? (
                                          <span className="struct-empty-hint">No classes yet.</span>
                                        ) : (
                                          divClasses.map((cls) => (
                                            <div key={cls._id} className="struct-class-row">
                                              <div>
                                                <strong>{cls.className}</strong>
                                                <div className="struct-meta">
                                                  Sem {cls.semester} · {cls.academicYear} ·{' '}
                                                  {(cls.teacherIds || []).length} teachers
                                                </div>
                                              </div>
                                              <div className="struct-node-actions">
                                                <Button
                                                  variant="outline"
                                                  size="sm"
                                                  onClick={() => openAssignTeachers(cls)}
                                                >
                                                  <Users size={13} />
                                                  Teachers
                                                </Button>
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() =>
                                                    openModal({
                                                      level: 'class',
                                                      mode: 'edit',
                                                      item: cls,
                                                    })
                                                  }
                                                >
                                                  <Edit3 size={13} />
                                                </Button>
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() =>
                                                    setDeleteTarget({ level: 'class', item: cls })
                                                  }
                                                >
                                                  <Trash2 size={13} />
                                                </Button>
                                              </div>
                                            </div>
                                          ))
                                        )}
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalState.open}
        onOpenChange={(open) => setModalState((p) => ({ ...p, open }))}
        title={`${modalState.mode === 'edit' ? 'Edit' : 'Add'} ${modalState.level}`}
      >
        <form className="form-grid" onSubmit={handleSaveSubmit}>
          {modalState.level === 'department' && (
            <>
              <Input
                id="st-dept-name"
                label="Department Name"
                required
                placeholder="e.g. Computer Applications"
                value={formState.name}
                onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
              />
              <Input
                id="st-dept-code"
                label="Department Code"
                required
                placeholder="e.g. MCA"
                value={formState.code}
                onChange={(e) => setFormState((p) => ({ ...p, code: e.target.value }))}
              />
            </>
          )}

          {modalState.level === 'year' && (
            <>
              <Input
                id="st-year-name"
                label="Academic Year Name"
                required
                placeholder="e.g. FY / SY / TY"
                value={formState.name}
                onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
              />
              <Input
                id="st-year-order"
                type="number"
                min={1}
                label="Display Order"
                required
                value={formState.order}
                onChange={(e) => setFormState((p) => ({ ...p, order: e.target.value }))}
              />
            </>
          )}

          {modalState.level === 'division' && (
            <div className="form-grid__full">
              <Input
                id="st-div-name"
                label="Division Name"
                required
                placeholder="e.g. A"
                value={formState.name}
                onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
          )}

          {modalState.level === 'class' && (
            <>
              <div className="form-grid__full">
                <Input
                  id="st-cls-name"
                  label="Class Name"
                  required
                  placeholder="e.g. MCA Sem 2 - Div A"
                  value={formState.className}
                  onChange={(e) => setFormState((p) => ({ ...p, className: e.target.value }))}
                />
              </div>
              <Input
                id="st-cls-sem"
                type="number"
                min={1}
                max={16}
                label="Semester"
                required
                value={formState.semester}
                onChange={(e) => setFormState((p) => ({ ...p, semester: e.target.value }))}
              />
              <Input
                id="st-cls-ay"
                label="Academic Year"
                required
                placeholder="2026-27"
                value={formState.academicYear}
                onChange={(e) => setFormState((p) => ({ ...p, academicYear: e.target.value }))}
              />
            </>
          )}

          <div className="form-grid__full struct-modal-actions">
            <Button
              variant="outline"
              onClick={() => setModalState((p) => ({ ...p, open: false }))}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Save
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(assignClassTarget)}
        onOpenChange={(open) => !open && setAssignClassTarget(null)}
        title={`Assign Teachers — ${assignClassTarget?.className || ''}`}
        subtitle="Select the faculty members allowed to manage quizzes and students in this class."
      >
        <div className="struct-teacher-list">
          {teachers.length === 0 ? (
            <p className="struct-empty-hint">No active teachers found in your school yet.</p>
          ) : (
            teachers.map((teacher) => (
              <label key={teacher._id} className="struct-teacher-item">
                <input
                  type="checkbox"
                  checked={selectedTeacherIds.includes(teacher._id)}
                  onChange={() => toggleTeacherSelection(teacher._id)}
                />
                <div>
                  <strong>{teacher.name}</strong>
                  <div className="struct-meta">
                    {teacher.email} {teacher.employeeId ? `· ${teacher.employeeId}` : ''}
                  </div>
                </div>
              </label>
            ))
          )}
        </div>
        <div className="struct-modal-actions">
          <Button variant="outline" onClick={() => setAssignClassTarget(null)}>
            Cancel
          </Button>
          <Button variant="primary" isLoading={isAssigning} onClick={saveAssignedTeachers}>
            Save Teacher Assignments
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.level || 'item'}?`}
        description="Items with linked child records or enrolled students cannot be deleted until cleared."
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
