// ControlPanel：右侧控制面板（背景 / 阴影 / 羽化 / 下载）

import { BackgroundPicker } from './BackgroundPicker';
import { ShadowSwitch } from './ShadowSwitch';
import { FeatherSlider } from './FeatherSlider';
import { DownloadButton } from './DownloadButton';
import { Settings2 } from 'lucide-react';

export function ControlPanel() {
  return (
    <aside className="w-full lg:w-[360px] xl:w-[400px] shrink-0 border-t lg:border-t-0 lg:border-l border-border bg-white dark:bg-[#0b0d10] flex flex-col max-h-[50vh] lg:max-h-none">
      <div className="p-4 sm:p-5 border-b border-border flex items-center gap-2">
        <Settings2 size={16} className="text-text-secondary dark:text-gray-400" />
        <h2 className="text-h2 font-medium text-text-primary dark:text-gray-100">控制面板</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
        <Section title="背景替换">
          <BackgroundPicker />
        </Section>

        <Section title="阴影处理">
          <ShadowSwitch />
        </Section>

        <Section title="边缘羽化">
          <FeatherSlider />
        </Section>
      </div>

      <div className="p-4 sm:p-5 border-t border-border">
        <DownloadButton />
        <p className="text-caption text-text-secondary dark:text-gray-500 text-center mt-2">
          文件名：原文件名_bg_removed.{'{png|jpg|webp}'}
        </p>
      </div>
    </aside>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-caption font-semibold text-text-primary dark:text-gray-200 uppercase tracking-wider mb-3">
        {title}
      </h3>
      {children}
    </div>
  );
}
