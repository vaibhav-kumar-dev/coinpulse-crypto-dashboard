export type ToastKind = 'success' | 'info' | 'error' | 'alert';

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
  action?: { label: string; run: () => void };
}

let next = 1;

class ToastStore {
  items = $state<Toast[]>([]);

  push(t: Omit<Toast, 'id'>, ms = 3600): void {
    const id = next++;
    this.items.push({ ...t, id });
    if (this.items.length > 4) this.items.shift();
    setTimeout(() => this.dismiss(id), ms);
  }

  dismiss(id: number): void {
    this.items = this.items.filter((t) => t.id !== id);
  }
}

export const toasts = new ToastStore();
