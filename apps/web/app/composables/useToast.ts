export type ToastKind = 'success' | 'info' | 'error';
export type Toast = { id: number; kind: ToastKind; text: string };

const DURATION_MS = 3500;
let nextId = 1;

export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => []);

  function dismiss(id: number) {
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
  }

  function show(text: string, kind: ToastKind = 'success') {
    const id = nextId++;
    toasts.value = [...toasts.value.slice(-2), { id, kind, text }];
    setTimeout(() => dismiss(id), DURATION_MS);
  }

  return { toasts, show, dismiss };
}
