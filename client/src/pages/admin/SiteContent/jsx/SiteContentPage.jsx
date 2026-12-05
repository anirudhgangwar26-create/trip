import { Edit3, Plus, Trash2 } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog/ConfirmDialog';
import Input from '../../../../components/ui/Input/Input';
import Modal from '../../../../components/ui/Modal/Modal';
import Select from '../../../../components/ui/Select/Select';
import Table from '../../../../components/ui/Table/Table';
import Tabs from '../../../../components/ui/Tabs/Tabs';
import { useSiteContent } from '../js/useSiteContent';
import '../css/SiteContentPage.css';

export default function SiteContentPage() {
  const {
    activeTab,
    setActiveTab,
    itemsByType,
    isLoading,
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
  } = useSiteContent();

  const columns = [
    { key: 'order', header: 'Order' },
    {
      key: 'title',
      header: 'Title',
      render: (row) => (
        <div>
          <strong>{row.title}</strong>
          <div className="sc-sub">{row.subtitle || row.authorName || ''}</div>
        </div>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'neutral'}>
          {row.isActive ? 'Active' : 'Hidden'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="sc-actions">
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

  const tabItems = [
    {
      value: 'carousel',
      label: 'Hero Carousel',
      content: (
        <Table
          columns={columns}
          data={itemsByType('carousel')}
          isLoading={isLoading}
          emptyTitle="No carousel slides"
        />
      ),
    },
    {
      value: 'feature',
      label: 'Feature Cards',
      content: (
        <Table
          columns={columns}
          data={itemsByType('feature')}
          isLoading={isLoading}
          emptyTitle="No feature cards"
        />
      ),
    },
    {
      value: 'testimonial',
      label: 'Testimonials',
      content: (
        <Table
          columns={columns}
          data={itemsByType('testimonial')}
          isLoading={isLoading}
          emptyTitle="No testimonials"
        />
      ),
    },
  ];

  return (
    <div className="sc-page">
      <div className="page-header">
        <div>
          <h1>Landing Site Content</h1>
          <p>Manage public carousel slides, feature cards, and academic testimonials.</p>
        </div>
        <Button variant="primary" onClick={() => openCreate(activeTab)}>
          <Plus size={18} />
          Add Content Item
        </Button>
      </div>

      <Card>
        <Tabs items={tabItems} value={activeTab} onValueChange={setActiveTab} />
      </Card>

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingItem ? 'Edit Landing Content' : 'Create Landing Content'}
        size="lg"
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          <Select
            id="sc-type"
            label="Section Type"
            value={formState.sectionType}
            onChange={(e) => setFormState((p) => ({ ...p, sectionType: e.target.value }))}
            options={[
              { value: 'carousel', label: 'Hero Carousel Slide' },
              { value: 'feature', label: 'Feature Card' },
              { value: 'testimonial', label: 'Testimonial' },
              { value: 'intro', label: 'Intro Block' },
            ]}
          />
          <Input
            id="sc-order"
            type="number"
            label="Display Order"
            value={formState.order}
            onChange={(e) => setFormState((p) => ({ ...p, order: e.target.value }))}
          />
          <div className="form-grid__full">
            <Input
              id="sc-title"
              label="Headline / Title"
              required
              value={formState.title}
              onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div className="form-grid__full">
            <Input
              id="sc-subtitle"
              label="Subtitle"
              value={formState.subtitle}
              onChange={(e) => setFormState((p) => ({ ...p, subtitle: e.target.value }))}
            />
          </div>
          <div className="form-grid__full">
            <Input
              id="sc-desc"
              as="textarea"
              label="Description / Quote"
              value={formState.description}
              onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
          <Input
            id="sc-img"
            label="Image URL (Carousel)"
            value={formState.imageUrl}
            onChange={(e) => setFormState((p) => ({ ...p, imageUrl: e.target.value }))}
          />
          <Input
            id="sc-icon"
            label="Lucide Icon Name (Feature)"
            value={formState.iconName}
            onChange={(e) => setFormState((p) => ({ ...p, iconName: e.target.value }))}
          />
          <Input
            id="sc-cta-text"
            label="Button Text"
            value={formState.ctaText}
            onChange={(e) => setFormState((p) => ({ ...p, ctaText: e.target.value }))}
          />
          <Input
            id="sc-cta-link"
            label="Button Link"
            value={formState.ctaLink}
            onChange={(e) => setFormState((p) => ({ ...p, ctaLink: e.target.value }))}
          />
          <Input
            id="sc-author"
            label="Author Name (Testimonial)"
            value={formState.authorName}
            onChange={(e) => setFormState((p) => ({ ...p, authorName: e.target.value }))}
          />
          <Input
            id="sc-author-role"
            label="Author Role (Testimonial)"
            value={formState.authorRole}
            onChange={(e) => setFormState((p) => ({ ...p, authorRole: e.target.value }))}
          />
          <Select
            id="sc-active"
            label="Visibility"
            value={String(formState.isActive)}
            onChange={(e) => setFormState((p) => ({ ...p, isActive: e.target.value === 'true' }))}
            options={[
              { value: 'true', label: 'Active (Visible on Landing)' },
              { value: 'false', label: 'Hidden' },
            ]}
          />
          <div className="form-grid__full sc-modal-actions">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Save Content
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Content Item?"
        description={`Remove "${deleteTarget?.title}" from the public landing page?`}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
