// ToastContainer：渲染 toastBus 中的消息

import { useEffect, useState } from 'react';
import { X, CheckCircle2, Info, AlertTriangle, AlertOctagon } from 'lucide-react';
import { toastBus, type ToastItem, type ToastKind } from '../lib/toast';
import { cn } from '../lib/utils';

const ICON: Record<ToastKind, React.ComponentType<{ size?: number; className?: string }>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertOctagon,
};

const COLOR: Record<ToastKind, string> = {
  info: 'text-primary border-primary/30 bg-blue-50 dark:bg-blue-950/30',
  success: 'text-success border-success/30 bg-green-50 dark:bg-green-950/30',
  warning: 'text-warning border-warning/30 bg-yellow-50 dark:bg-yellow-950/30',
  error: 'text-error border-error/30 bg-red-50 dark:bg-red-950/30',
};

export function ToastContainer() {
  const [items, setItems] = useState<ToastItem[]>([]);
  useEffect(() => toastBus.subscribe(setItems), []);

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      {items.map((t) => {
        const Icon = ICON[t.kind];
        return (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto flex items-start gap-2 px-3 py-2.5 rounded-lg border shadow-md animate-slide-up text-body',
              COLOR[t.kind],
            )}
          >
            <Icon size={16} className="mt-0.5 shrink-0" />
            <span className="flex-1 text-text-primary dark:text-gray-100">{t.message}</span>
            <button
              onClick={() => toastBus.dismiss(t.id)}
              className="text-text-secondary dark:text-gray-500 hover:text-text-primary dark:hover:text-gray-200 shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
