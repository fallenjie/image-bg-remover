// 轻量级 toast 事件总线（不引入完整 toaster，保持简单）
import { uid } from './utils';

export type ToastKind = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  kind: ToastKind;
  message: string;
  ttl: number;
}

type Listener = (toasts: ToastItem[]) => void;

class ToastBus {
  private items: ToastItem[] = [];
  private listeners: Set<Listener> = new Set();

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.items);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    for (const l of this.listeners) l(this.items);
  }

  push(message: string, kind: ToastKind = 'info', ttl = 3500): string {
    const id = uid();
    this.items = [...this.items, { id, kind, message, ttl }];
    this.emit();
    setTimeout(() => this.dismiss(id), ttl);
    return id;
  }

  dismiss(id: string) {
    this.items = this.items.filter((t) => t.id !== id);
    this.emit();
  }
}

export const toastBus = new ToastBus();
