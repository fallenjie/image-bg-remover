// BackgroundPicker：背景色选择

import { Check } from 'lucide-react';
import { useAppStore } from '../store/app';
import type { BgConfig, BgType } from '../lib/types';
import { cn } from '../lib/utils';

const PRESETS: { type: BgType; label: string; swatch: string }[] = [
  { type: 'transparent', label: '透明', swatch: 'checker' },
  { type: 'white', label: '白', swatch: '#ffffff' },
  { type: 'black', label: '黑', swatch: '#000000' },
  { type: 'color', label: '纯色', swatch: 'custom' },
];

export function BackgroundPicker() {
  const bg = useAppStore((s) => s.bg);
  const setBg = useAppStore((s) => s.setBg);

  const select = (type: BgType) => {
    let next: BgConfig = { ...bg, type };
    if (type === 'color' && !bg.color) next.color = '#3B82F6';
    if (type === 'white') next.color = '#ffffff';
    if (type === 'black') next.color = '#000000';
    setBg(next);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-caption font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wide">
          背景
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {PRESETS.map((p) => {
          const active = bg.type === p.type;
          return (
            <button
              key={p.type}
              onClick={() => select(p.type)}
              className={cn(
                'group relative aspect-square rounded-lg border-2 transition-all overflow-hidden',
                active
                  ? 'border-primary ring-2 ring-primary/30'
                  : 'border-border hover:border-primary/50',
              )}
              title={p.label}
            >
              {p.swatch === 'checker' ? (
                <div className="absolute inset-0 checker-bg" />
              ) : p.swatch === 'custom' ? (
                <div
                  className="absolute inset-0"
                  style={{ backgroundColor: bg.color || '#3B82F6' }}
                />
              ) : (
                <div
                  className="absolute inset-0"
                  style={{ backgroundColor: p.swatch }}
                />
              )}
              {active && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center">
                    <Check size={12} />
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
      {bg.type === 'color' && (
        <div className="mt-2 flex items-center gap-2">
          <input
            type="color"
            value={bg.color}
            onChange={(e) => setBg({ ...bg, color: e.target.value })}
            className="h-9 w-12 rounded border border-border cursor-pointer bg-transparent"
          />
          <input
            type="text"
            value={bg.color}
            onChange={(e) => setBg({ ...bg, color: e.target.value })}
            className="flex-1 px-2 py-1.5 text-body border border-border rounded font-mono uppercase"
            placeholder="#RRGGBB"
          />
        </div>
      )}
    </div>
  );
}
