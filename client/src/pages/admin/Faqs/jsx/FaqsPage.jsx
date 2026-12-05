import { Edit3, Plus, Trash2 } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog/ConfirmDialog';
import Input from '../../../../components/ui/Input/Input';
import Modal from '../../../../components/ui/Modal/Modal';
import Select from '../../../../components/ui/Select/Select';
import Table from '../../../../components/ui/Table/Table';
import { useFaqs } from '../js/useFaqs';
import '../css/FaqsPage.css';

export default function FaqsPage() {
  const {
    faqs,
    isLoading,
    modalOpen,
    setModalOpen,
    editingFaq,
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
  } = useFaqs();

  const columns = [
    { key: 'order', header: 'Order' },
    {
      key: 'question',
      header: 'Question & Answer',
      render: (row) => (
        <div>
          <strong>{row.question}</strong>
          <p className="faqs-answer-preview">{row.answer}</p>
        </div>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'neutral'}>
          {row.isActive ? 'Published' : 'Hidden'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="faqs-actions">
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
    <div className="faqs-page">
      <div className="page-header">
        <div>
          <h1>FAQs Management</h1>
          <p>Maintain the public FAQ accordion displayed on the QuizPulse landing page.</p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={18} />
          Add FAQ
        </Button>
      </div>

      <Card>
        <Table columns={columns} data={faqs} isLoading={isLoading} emptyTitle="No FAQs yet" />
      </Card>

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingFaq ? 'Edit FAQ' : 'Create FAQ'}
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-grid__full">
            <Input
              id="faq-question"
              label="Question"
              required
              value={formState.question}
              onChange={(e) => setFormState((p) => ({ ...p, question: e.target.value }))}
            />
          </div>
          <div className="form-grid__full">
            <Input
              id="faq-answer"
              as="textarea"
              label="Answer"
              required
              value={formState.answer}
              onChange={(e) => setFormState((p) => ({ ...p, answer: e.target.value }))}
            />
          </div>
          <Input
            id="faq-order"
            type="number"
            label="Order"
            value={formState.order}
            onChange={(e) => setFormState((p) => ({ ...p, order: e.target.value }))}
          />
          <Select
            id="faq-active"
            label="Visibility"
            value={String(formState.isActive)}
            onChange={(e) => setFormState((p) => ({ ...p, isActive: e.target.value === 'true' }))}
            options={[
              { value: 'true', label: 'Published' },
              { value: 'false', label: 'Hidden' },
            ]}
          />
          <div className="form-grid__full faqs-modal-actions">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Save FAQ
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete FAQ?"
        description="This FAQ will immediately disappear from the public landing page."
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
