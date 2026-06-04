// Header：Logo + 模型选择

import * as Tabs from '@radix-ui/react-tabs';
import { Sparkles, Zap } from 'lucide-react';
import { useAppStore } from '../store/app';
import { MODELS, type ModelId } from '../lib/types';
import { cn } from '../lib/utils';

const MODEL_OPTIONS: ModelId[] = ['u2netp', 'isnet-general-use'];

export function Header() {
  const modelId = useAppStore((s) => s.modelId);
  const setModel = useAppStore((s) => s.setModel);

  return (
    <header className="flex items-center justify-between px-4 sm:px-6 h-16 border-b border-border bg-white dark:bg-[#0b0d10] dark:border-gray-800 shrink-0">
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-primary flex items-center justify-center text-white">
          <Sparkles size={18} />
        </div>
        <div>
          <h1 className="text-h2 font-semibold text-text-primary dark:text-gray-100 leading-none">
            image-bg-remover
          </h1>
          <p className="text-caption text-text-secondary dark:text-gray-500 mt-0.5 hidden sm:block">
            纯前端 · 零上传 · 一键白底
          </p>
        </div>
      </div>

      <Tabs.Root
        value={modelId}
        onValueChange={(v) => setModel(v as ModelId)}
        className="hidden sm:block"
      >
        <Tabs.List className="inline-flex bg-surface dark:bg-gray-900 p-1 rounded-lg">
          {MODEL_OPTIONS.map((id) => (
            <Tabs.Trigger
              key={id}
              value={id}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-body font-medium',
                'text-text-secondary dark:text-gray-400',
                'data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800',
                'data-[state=active]:text-text-primary dark:data-[state=active]:text-gray-100',
                'data-[state=active]:shadow-sm transition-all',
              )}
            >
              {id === 'u2netp' ? <Zap size={14} /> : <Sparkles size={14} />}
              {MODELS[id].name}
              <span className="text-caption text-text-secondary dark:text-gray-500">
                {MODELS[id].size}
              </span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </Tabs.Root>
    </header>
  );
}
