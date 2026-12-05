import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import './Modal.css';

export default function Modal({ open, onOpenChange, title, subtitle, size = 'md', children }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal__overlay" />
        <Dialog.Content className={`modal__content modal__content--${size}`}>
          <div className="modal__header">
            <div>
              {title && <Dialog.Title className="modal__title">{title}</Dialog.Title>}
              {subtitle && <Dialog.Description className="modal__subtitle">{subtitle}</Dialog.Description>}
            </div>
            <Dialog.Close asChild>
              <button type="button" className="modal__close" aria-label="Close modal">
                <X size={18} />
              </button>
            </Dialog.Close>
          </div>
          <div className="modal__body">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
