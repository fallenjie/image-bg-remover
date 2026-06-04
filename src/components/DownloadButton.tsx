// DownloadButton：单图下载（PNG / JPG / WebP）

import { useState } from 'react';
import { Download, ChevronDown } from 'lucide-react';
import { useAppStore } from '../store/app';
import type { ImageFormat } from '../lib/types';
import { cn, downloadBlob, sanitizeFilename } from '../lib/utils';
import { toastBus } from '../lib/toast';

const FORMATS: { id: ImageFormat; label: string; ext: string }[] = [
  { id: 'png', label: 'PNG (透明)', ext: 'png' },
  { id: 'jpg', label: 'JPG (白底)', ext: 'jpg' },
  { id: 'webp', label: 'WebP', ext: 'webp' },
];

export function DownloadButton() {
  const current = useAppStore((s) => s.current);
  const format = useAppStore((s) => s.downloadFormat);
  const setFormat = useAppStore((s) => s.setDownloadFormat);
  const [open, setOpen] = useState(false);
  const disabled = !current?.resultBlob;

  const download = () => {
    if (!current?.resultBlob) {
      toastBus.push('没有可下载的结果', 'warning');
      return;
    }
    const f = FORMATS.find((x) => x.id === format)!;
    const name = `${sanitizeFilename(current.file.name)}_bg_removed.${f.ext}`;
    downloadBlob(current.resultBlob, name);
  };

  return (
    <div className="relative">
      <div className="flex">
        <button
          onClick={download}
          disabled={disabled}
          className={cn(
            'flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-l-lg font-medium text-body',
            disabled
              ? 'bg-gray-200 dark:bg-gray-800 text-text-secondary cursor-not-allowed'
              : 'bg-primary text-white hover:bg-primary-hover transition-colors',
          )}
        >
          <Download size={16} />
          下载 {FORMATS.find((x) => x.id === format)?.label}
        </button>
        <button
          onClick={() => setOpen((v) => !v)}
          disabled={disabled}
          className={cn(
            'inline-flex items-center justify-center w-10 rounded-r-lg border-l',
            disabled
              ? 'bg-gray-200 dark:bg-gray-800 text-text-secondary cursor-not-allowed border-gray-300 dark:border-gray-700'
              : 'bg-primary text-white hover:bg-primary-hover border-white/20',
          )}
          aria-label="切换格式"
        >
          <ChevronDown size={14} />
        </button>
      </div>

      {open && !disabled && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-12 z-20 w-44 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-border py-1 animate-fade-in">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setFormat(f.id);
                  setOpen(false);
                }}
                className={cn(
                  'w-full text-left px-3 py-1.5 text-body hover:bg-surface dark:hover:bg-gray-700',
                  format === f.id && 'text-primary font-medium',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
