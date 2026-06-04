// ProgressBar：阶段 + 进度百分比

import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAppStore } from '../store/app';
import { cn } from '../lib/utils';

const STAGE_LABEL: Record<string, string> = {
  idle: '待命',
  'loading-model': '加载模型',
  inference: '推理中',
  postprocess: '后处理',
  composing: '合成中',
  done: '完成',
  error: '出错',
};

export function ProgressBar() {
  const progress = useAppStore((s) => s.progress);

  if (progress.stage === 'idle') return null;

  const pct = Math.round(progress.percent);
  const Icon =
    progress.stage === 'error'
      ? AlertCircle
      : progress.stage === 'done'
      ? CheckCircle2
      : Loader2;

  return (
    <div className="border-t border-border bg-white dark:bg-[#0b0d10] px-4 sm:px-6 py-3 shrink-0">
      <div className="flex items-center gap-3 max-w-6xl mx-auto">
        <Icon
          size={16}
          className={cn(
            'shrink-0',
            progress.stage === 'error'
              ? 'text-error'
              : progress.stage === 'done'
              ? 'text-success'
              : 'text-primary animate-spin',
          )}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-caption text-text-secondary dark:text-gray-400 truncate">
              {STAGE_LABEL[progress.stage] ?? progress.stage} · {progress.message}
            </span>
            <span className="text-caption font-mono tabular-nums text-text-primary dark:text-gray-200 ml-2 shrink-0">
              {pct}%
            </span>
          </div>
          <div className="h-1.5 bg-surface dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full transition-all duration-200 ease-out rounded-full',
                progress.stage === 'error'
                  ? 'bg-error'
                  : progress.stage === 'done'
                  ? 'bg-success'
                  : 'bg-primary',
              )}
              style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
