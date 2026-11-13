// Notifications discrètes (toasts) — abonnement simple hors React.
export interface Toast {
  id: number;
  msg: string;
  kind: 'info' | 'error';
}

type Listener = (toasts: Toast[]) => void;

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l([...toasts]));
}

export const toast = {
  show(msg: string, kind: 'info' | 'error' = 'info') {
    const id = nextId++;
    toasts = [...toasts, { id, msg, kind }];
    emit();
    setTimeout(() => {
      toasts = toasts.filter((t) => t.id !== id);
      emit();
    }, 3200);
  },
  error(msg: string) {
    toast.show(msg, 'error');
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  current() {
    return [...toasts];
  },
};
