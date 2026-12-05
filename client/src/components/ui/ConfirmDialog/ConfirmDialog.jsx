import Button from '../Button/Button';
import Modal from '../Modal/Modal';
import './ConfirmDialog.css';

export default function ConfirmDialog({
  open,
  onOpenChange,
  title = 'Confirm Action',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
  onConfirm,
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title} size="sm">
      <div className="confirm-dialog">
        <p className="confirm-dialog__desc">{description}</p>
        <div className="confirm-dialog__actions">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm} isLoading={isLoading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
