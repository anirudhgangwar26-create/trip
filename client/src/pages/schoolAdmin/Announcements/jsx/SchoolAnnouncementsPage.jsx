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
import { useSchoolAnnouncements } from '../js/useSchoolAnnouncements';
import '../css/SchoolAnnouncementsPage.css';

export default function SchoolAnnouncementsPage() {
  const {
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
  } = useSchoolAnnouncements();

  const columns = [
    {
      key: 'title',
      header: 'Announcement',
      render: (row) => (
        <div>
          <strong>{row.title}</strong>
          <p className="sann-preview">{row.content}</p>
        </div>
      ),
    },
    {
      key: 'scope',
      header: 'Audience',
      render: (row) =>
        row.scope === 'platform' ? (
          <Badge variant="info">Platform-Wide</Badge>
        ) : row.classIds?.length > 0 ? (
          <Badge variant="warning">{row.classIds.length} Class(es)</Badge>
        ) : (
          <Badge variant="success">Entire School</Badge>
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
      render: (row) => <span className="sann-date">{formatDateTime(row.publishAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        row.scope === 'platform' ? (
          <span className="sann-readonly">Platform Notice</span>
        ) : (
          <div className="sann-actions">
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
    <div className="sann-page">
      <div className="page-header">
        <div>
          <h1>School Announcements</h1>
          <p>Notify all teachers and students or target specific classes.</p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={18} />
          Publish Announcement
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
        title={editingItem ? 'Edit School Announcement' : 'New School Announcement'}
        size="lg"
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-grid__full">
            <Input
              id="sann-title"
              label="Headline"
              required
              value={formState.title}
              onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div className="form-grid__full">
            <Input
              id="sann-content"
              as="textarea"
              label="Content"
              required
              value={formState.content}
              onChange={(e) => setFormState((p) => ({ ...p, content: e.target.value }))}
            />
          </div>
          <Select
            id="sann-priority"
            label="Priority"
            value={formState.priority}
            onChange={(e) => setFormState((p) => ({ ...p, priority: e.target.value }))}
            options={PRIORITY_OPTIONS}
          />
          <Select
            id="sann-active"
            label="Status"
            value={String(formState.isActive)}
            onChange={(e) => setFormState((p) => ({ ...p, isActive: e.target.value === 'true' }))}
            options={[
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' },
            ]}
          />
          <Input
            id="sann-pub"
            type="datetime-local"
            label="Publish At"
            value={formState.publishAt}
            onChange={(e) => setFormState((p) => ({ ...p, publishAt: e.target.value }))}
          />
          <Input
            id="sann-exp"
            type="datetime-local"
            label="Expires At (optional)"
            value={formState.expiresAt}
            onChange={(e) => setFormState((p) => ({ ...p, expiresAt: e.target.value }))}
          />

          <div className="form-grid__full sann-class-box">
            <span className="sann-class-title">
              Target Classes (leave all unchecked to broadcast to the entire school)
            </span>
            <div className="sann-class-scroll">
              {classes.map((cls) => (
                <label key={cls._id} className="sann-class-item">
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

          <div className="form-grid__full sann-modal-actions">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Save Announcement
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
