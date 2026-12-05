import { Edit3, Plus, Trash2 } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog/ConfirmDialog';
import Input from '../../../../components/ui/Input/Input';
import Modal from '../../../../components/ui/Modal/Modal';
import Pagination from '../../../../components/ui/Pagination/Pagination';
import Select from '../../../../components/ui/Select/Select';
import Table from '../../../../components/ui/Table/Table';
import { PRIORITY_OPTIONS } from '../../../../utils/constants';
import { formatDateTime } from '../../../../utils/formatDate';
import { useTeacherAnnouncements } from '../js/useTeacherAnnouncements';
import '../css/TeacherAnnouncementsPage.css';

export default function TeacherAnnouncementsPage() {
  const {
    currentUserId,
    announcements,
    meta,
    isLoading,
    classes,
    setPage,
    modalOpen,
    setModalOpen,
    editingItem,
    formState,
    setFormState,
    openCreate,
    openEdit,
    toggleClassId,
    handleSubmit,
    isSaving,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    isDeleting,
  } = useTeacherAnnouncements();

  const columns = [
    {
      key: 'title',
      header: 'Announcement',
      render: (row) => (
        <div>
          <strong>{row.title}</strong>
          <p className="tann-preview">{row.content}</p>
        </div>
      ),
    },
    {
      key: 'scope',
      header: 'Scope',
      render: (row) =>
        row.scope === 'class' ? (
          <Badge variant="success">{(row.classIds || []).length} Class(es)</Badge>
        ) : (
          <Badge variant="info">{row.scope}</Badge>
        ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => (
        <Badge
          variant={
            row.priority === 'high' ? 'danger' : row.priority === 'medium' ? 'warning' : 'neutral'
          }
        >
          {row.priority}
        </Badge>
      ),
    },
    {
      key: 'publishAt',
      header: 'Published',
      render: (row) => <span className="tann-date">{formatDateTime(row.publishAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const isOwner = String(row.createdBy?._id || row.createdBy) === String(currentUserId);
        return isOwner ? (
          <div className="tann-actions">
            <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
              <Edit3 size={14} />
              Edit
            </Button>
            <Button variant="danger" size="sm" onClick={() => setDeleteTarget(row)}>
              <Trash2 size={14} />
              Delete
            </Button>
          </div>
        ) : (
          <span className="tann-readonly">Institutional Notice</span>
        );
      },
    },
  ];

  return (
    <div className="tann-page">
      <div className="page-header">
        <div>
          <h1>Class Announcements</h1>
          <p>Post reminders and exam updates directly to your students’ notification feeds.</p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={18} />
          New Class Notice
        </Button>
      </div>

      <Card>
        <Table
          columns={columns}
          data={announcements}
          isLoading={isLoading}
          emptyTitle="No announcements yet"
        />
        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </Card>

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingItem ? 'Edit Class Announcement' : 'New Class Announcement'}
        size="lg"
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-grid__full">
            <Input
              id="tann-title"
              label="Headline"
              required
              value={formState.title}
              onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div className="form-grid__full">
            <Input
              id="tann-content"
              as="textarea"
              label="Message"
              required
              value={formState.content}
              onChange={(e) => setFormState((p) => ({ ...p, content: e.target.value }))}
            />
          </div>
          <Select
            id="tann-priority"
            label="Priority"
            value={formState.priority}
            onChange={(e) => setFormState((p) => ({ ...p, priority: e.target.value }))}
            options={PRIORITY_OPTIONS}
          />
          <Select
            id="tann-active"
            label="Status"
            value={String(formState.isActive)}
            onChange={(e) => setFormState((p) => ({ ...p, isActive: e.target.value === 'true' }))}
            options={[
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' },
            ]}
          />
          <Input
            id="tann-pub"
            type="datetime-local"
            label="Publish At"
            value={formState.publishAt}
            onChange={(e) => setFormState((p) => ({ ...p, publishAt: e.target.value }))}
          />
          <Input
            id="tann-exp"
            type="datetime-local"
            label="Expires At (optional)"
            value={formState.expiresAt}
            onChange={(e) => setFormState((p) => ({ ...p, expiresAt: e.target.value }))}
          />

          <div className="form-grid__full tann-class-box">
            <span className="tann-class-title">Select Target Classes (Required)</span>
            <div className="tann-class-scroll">
              {classes.map((cls) => (
                <label key={cls._id} className="tann-class-item">
                  <input
                    type="checkbox"
                    checked={formState.classIds.includes(cls._id)}
                    onChange={() => toggleClassId(cls._id)}
                  />
                  <span>{cls.className}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-grid__full tann-modal-actions">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Publish Notice
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Announcement?"
        description={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
