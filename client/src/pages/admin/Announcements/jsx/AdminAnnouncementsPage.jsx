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
import { useAdminAnnouncements } from '../js/useAdminAnnouncements';
import '../css/AdminAnnouncementsPage.css';

export default function AdminAnnouncementsPage() {
  const {
    announcements,
    meta,
    isLoading,
    setPage,
    modalOpen,
    setModalOpen,
    editingItem,
    formState,
    setFormState,
    openCreate,
    openEdit,
    handleSubmit,
    isSaving,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    isDeleting,
  } = useAdminAnnouncements();

  const columns = [
    {
      key: 'title',
      header: 'Announcement',
      render: (row) => (
        <div>
          <strong>{row.title}</strong>
          <p className="aa-preview">{row.content}</p>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => (
        <Badge
          variant={
            row.priority === 'high' ? 'danger' : row.priority === 'medium' ? 'warning' : 'info'
          }
        >
          {row.priority}
        </Badge>
      ),
    },
    {
      key: 'publishAt',
      header: 'Publish Window',
      render: (row) => (
        <span className="aa-dates">
          {formatDateTime(row.publishAt)}
          {row.expiresAt ? ` → ${formatDateTime(row.expiresAt)}` : ' (No expiry)'}
        </span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'neutral'}>
          {row.isActive ? 'Active' : 'Archived'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="aa-actions">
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
    <div className="aa-page">
      <div className="page-header">
        <div>
          <h1>Platform Announcements</h1>
          <p>Broadcast global maintenance alerts and release notices to all partner schools.</p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={18} />
          New Announcement
        </Button>
      </div>

      <Card>
        <Table
          columns={columns}
          data={announcements}
          isLoading={isLoading}
          emptyTitle="No platform announcements"
        />
        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </Card>

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingItem ? 'Edit Announcement' : 'Publish Platform Announcement'}
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-grid__full">
            <Input
              id="aa-title"
              label="Headline"
              required
              value={formState.title}
              onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div className="form-grid__full">
            <Input
              id="aa-content"
              as="textarea"
              label="Message"
              required
              value={formState.content}
              onChange={(e) => setFormState((p) => ({ ...p, content: e.target.value }))}
            />
          </div>
          <Select
            id="aa-priority"
            label="Priority"
            value={formState.priority}
            onChange={(e) => setFormState((p) => ({ ...p, priority: e.target.value }))}
            options={PRIORITY_OPTIONS}
          />
          <Select
            id="aa-active"
            label="Status"
            value={String(formState.isActive)}
            onChange={(e) => setFormState((p) => ({ ...p, isActive: e.target.value === 'true' }))}
            options={[
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Archived' },
            ]}
          />
          <Input
            id="aa-pub"
            type="datetime-local"
            label="Publish At"
            value={formState.publishAt}
            onChange={(e) => setFormState((p) => ({ ...p, publishAt: e.target.value }))}
          />
          <Input
            id="aa-exp"
            type="datetime-local"
            label="Expires At (optional)"
            value={formState.expiresAt}
            onChange={(e) => setFormState((p) => ({ ...p, expiresAt: e.target.value }))}
          />
          <div className="form-grid__full aa-modal-actions">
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
        description={`Remove "${deleteTarget?.title}" permanently?`}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
