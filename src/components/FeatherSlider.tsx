// FeatherSlider：边缘羽化 0-5px

import { useEffect, useState } from 'react';
import { useAppStore } from '../store/app';

export function FeatherSlider() {
  const feather = useAppStore((s) => s.feather);
  const setFeather = useAppStore((s) => s.setFeather);
  const [local, setLocal] = useState(feather);

  // 同步外部更新
  useEffect(() => {
    setLocal(feather);
  }, [feather]);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-caption font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wide">
          边缘羽化
        </span>
        <span className="text-caption text-text-secondary dark:text-gray-400 tabular-nums">
          {local.toFixed(1)} px
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={5}
        step={0.5}
        value={local}
        onChange={(e) => setLocal(parseFloat(e.target.value))}
        onMouseUp={() => setFeather(local)}
        onTouchEnd={() => setFeather(local)}
        onKeyUp={() => setFeather(local)}
      />
      <div className="flex justify-between text-caption text-text-secondary dark:text-gray-500 mt-1">
        <span>0</span>
        <span>2.5</span>
        <span>5</span>
      </div>
    </div>
  );
}
