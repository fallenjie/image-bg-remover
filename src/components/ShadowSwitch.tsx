// ShadowSwitch：阴影三档开关

import { useAppStore } from '../store/app';
import type { ShadowLevel } from '../lib/types';
import { cn } from '../lib/utils';

const OPTIONS: { level: ShadowLevel; label: string; desc: string }[] = [
  { level: 0, label: '关', desc: '原样保留' },
  { level: 1, label: '软保留', desc: '淡化椭圆暗影' },
  { level: 2, label: '硬去除', desc: '符合白底规范' },
];

export function ShadowSwitch() {
  const level = useAppStore((s) => s.shadowLevel);
  const setLevel = useAppStore((s) => s.setShadowLevel);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-caption font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wide">
          阴影处理
        </span>
      </div>
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-surface dark:bg-gray-900 rounded-lg">
        {OPTIONS.map((o) => {
          const active = level === o.level;
          return (
            <button
              key={o.level}
              onClick={() => setLevel(o.level)}
              className={cn(
                'flex flex-col items-center py-2 px-1 rounded-md text-center transition-all',
                active
                  ? 'bg-white dark:bg-gray-800 shadow-sm text-primary'
                  : 'text-text-secondary dark:text-gray-400 hover:text-text-primary dark:hover:text-gray-200',
              )}
              title={o.desc}
            >
              <span className="text-body font-medium leading-none">{o.label}</span>
              <span className="text-caption mt-1 leading-none opacity-80">{o.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
