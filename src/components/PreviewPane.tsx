// PreviewPane：原图 vs 结果对比

import { useEffect, useRef, useState } from 'react';
import { Download, Eye, EyeOff } from 'lucide-react';
import { useAppStore } from '../store/app';
import { DropZone } from './DropZone';
import { cn } from '../lib/utils';

export function PreviewPane() {
  const current = useAppStore((s) => s.current);
  const [showOriginal, setShowOriginal] = useState(false);
  const [fitScale, setFitScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  // 计算 fit 缩放
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !current) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth - 32;
      const h = el.clientHeight - 32;
      const s = Math.min(1, w / current.width, h / current.height);
      setFitScale(s);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [current]);

  if (!current) {
    return (
      <div className="flex-1 flex flex-col min-h-0 p-3 sm:p-4">
        <DropZone />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 p-3 sm:p-4 gap-3">
      {/* 工具栏 */}
      <div className="flex items-center justify-between">
        <div className="text-caption text-text-secondary dark:text-gray-400">
          原图 {current.width}×{current.height} ·{' '}
          {(current.file.size / 1024 / 1024).toFixed(2)} MB
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowOriginal((v) => !v)}
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-caption border',
              showOriginal
                ? 'bg-primary text-white border-primary'
                : 'border-border text-text-secondary dark:text-gray-400 hover:bg-surface dark:hover:bg-gray-800',
            )}
            title="按住查看原图"
          >
            {showOriginal ? <Eye size={12} /> : <EyeOff size={12} />}
            对比原图
          </button>
        </div>
      </div>

      {/* 预览画布 */}
      <div
        ref={containerRef}
        className="flex-1 min-h-0 rounded-xl checker-bg dark:checker-bg border border-border overflow-hidden flex items-center justify-center p-4"
      >
        <div
          className="relative shadow-lg"
          style={{
            width: current.width * fitScale,
            height: current.height * fitScale,
          }}
        >
          {/* 结果图 */}
          {current.resultUrl ? (
            <img
              src={current.resultUrl}
              alt="result"
              className="absolute inset-0 w-full h-full object-contain"
              draggable={false}
            />
          ) : current.status === 'processing' ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-black/60">
              <div className="text-text-secondary dark:text-gray-300 text-body">处理中…</div>
            </div>
          ) : (
            <img
              src={current.originalUrl}
              alt="original"
              className="absolute inset-0 w-full h-full object-contain"
              draggable={false}
            />
          )}

          {/* 对比原图覆盖 */}
          {showOriginal && current.resultUrl && (
            <img
              src={current.originalUrl}
              alt="original-overlay"
              className="absolute inset-0 w-full h-full object-contain"
              draggable={false}
            />
          )}

          {/* 没有结果时显示下载按钮提示 */}
          {!current.resultUrl && current.status !== 'processing' && (
            <div className="absolute -bottom-12 left-0 right-0 flex justify-center">
              <div className="text-caption text-text-secondary dark:text-gray-500 bg-white/90 dark:bg-gray-800/90 px-3 py-1 rounded-full">
                <Download size={12} className="inline mr-1" />
                等待处理完成…
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
