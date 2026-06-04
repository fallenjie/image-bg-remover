// DropZone：拖拽 / 点击 / 粘贴入口

import { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, Image as ImageIcon, Loader2 } from 'lucide-react';
import { cn, isImageFile, uid } from '../lib/utils';
import type { ImageTask } from '../lib/types';
import { useAppStore } from '../store/app';
import { toastBus } from '../lib/toast';

const MAX_SIDE = 4096;
const MAX_SIZE = 20 * 1024 * 1024;

async function fileToTask(file: File): Promise<ImageTask> {
  if (!isImageFile(file)) {
    throw new Error('不支持的文件类型，请上传 JPG / PNG / WebP / BMP');
  }
  if (file.size > MAX_SIZE) {
    throw new Error('文件过大（>20MB）');
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('图片解码失败'));
    img.src = url;
  });
  if (img.naturalWidth > MAX_SIDE || img.naturalHeight > MAX_SIDE) {
    URL.revokeObjectURL(url);
    throw new Error(`图片尺寸超过限制，最大 ${MAX_SIDE}×${MAX_SIDE}`);
  }
  return {
    id: uid(),
    file,
    width: img.naturalWidth,
    height: img.naturalHeight,
    originalUrl: url,
    status: 'pending',
  };
}

export function DropZone() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const setCurrent = useAppStore((s) => s.setCurrentTask);
  const current = useAppStore((s) => s.current);
  const progress = useAppStore((s) => s.progress);
  const isBusy = progress.stage === 'inference' || progress.stage === 'loading-model' || progress.stage === 'postprocess' || progress.stage === 'composing';

  const handleFile = useCallback(
    async (file: File) => {
      try {
        const task = await fileToTask(file);
        // 如果已有图，回收旧 URL
        if (current?.originalUrl) URL.revokeObjectURL(current.originalUrl);
        if (current?.resultUrl) URL.revokeObjectURL(current.resultUrl);
        setCurrent(task);
      } catch (e) {
        toastBus.push((e as Error).message, 'error');
      }
    },
    [current, setCurrent],
  );

  // 拖拽
  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) void handleFile(file);
    },
    [handleFile],
  );

  // 粘贴
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) {
            void handleFile(f);
            toastBus.push('已识别剪贴板图片', 'info');
          }
          break;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFile]);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => !isBusy && inputRef.current?.click()}
      className={cn(
        'group relative flex-1 min-h-[280px] sm:min-h-[400px] rounded-xl border-2 border-dashed transition-all cursor-pointer overflow-hidden',
        'flex flex-col items-center justify-center text-center p-6 sm:p-8',
        dragOver
          ? 'border-primary bg-primary/5'
          : 'border-border bg-surface dark:bg-gray-900 hover:border-primary/50',
        isBusy && 'pointer-events-none opacity-60',
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/bmp"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleFile(f);
          e.target.value = '';
        }}
      />
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
        {isBusy ? <Loader2 size={28} className="animate-spin" /> : <Upload size={28} />}
      </div>
      <h3 className="text-h2 font-medium text-text-primary dark:text-gray-100 mb-1.5">
        {isBusy ? '处理中…' : '拖入图片 / 点击上传 / Ctrl+V 粘贴'}
      </h3>
      <p className="text-body text-text-secondary dark:text-gray-400 max-w-md">
        支持 JPG / PNG / WebP / BMP，单图最大 {MAX_SIDE}×{MAX_SIDE}，20MB 以内
      </p>
      <div className="mt-4 sm:mt-6 flex items-center gap-2 text-caption text-text-secondary dark:text-gray-500">
        <ImageIcon size={12} />
        所有处理在浏览器本地完成，图片不会上传
      </div>
    </div>
  );
}
