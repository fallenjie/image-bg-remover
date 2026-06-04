// App 根组件：组合 Header / Workbench / ControlPanel / ProgressBar / Toast

import { useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { PreviewPane } from './components/PreviewPane';
import { ControlPanel } from './components/ControlPanel';
import { ProgressBar } from './components/ProgressBar';
import { ToastContainer } from './components/ToastContainer';
import { useAppStore } from './store/app';
import { processCurrent } from './core/pipeline';

export default function App() {
  const shadowLevel = useAppStore((s) => s.shadowLevel);
  const feather = useAppStore((s) => s.feather);
  const bg = useAppStore((s) => s.bg);
  const current = useAppStore((s) => s.current);

  // 当前图片变化时自动处理
  const lastTaskIdRef = useRef<string | null>(null);
  useEffect(() => {
    const id = current?.id ?? null;
    if (id && id !== lastTaskIdRef.current) {
      lastTaskIdRef.current = id;
      void processCurrent();
    } else if (!id) {
      lastTaskIdRef.current = null;
    }
  }, [current?.id]);

  // 设置变化时重新处理（仅在已有结果时）
  useEffect(() => {
    if (current && current.status === 'done') {
      void processCurrent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shadowLevel, feather, bg.type, bg.color]);

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-[#0b0d10] text-text-primary dark:text-gray-100">
      <Header />

      <main className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          <PreviewPane />
        </div>
        <ControlPanel />
      </main>

      <ProgressBar />
      <ToastContainer />
    </div>
  );
}
