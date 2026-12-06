import { toast } from 'sonner';

const TOAST_HANDLERS = Object.freeze({
  success(message) {
    toast.success(message);
  },
  error(message) {
    toast.error(message);
  },
  info(message) {
    toast.info(message);
  },
  warning(message) {
    toast.warning(message);
  },
});

export function useToast() {
  return TOAST_HANDLERS;
}
