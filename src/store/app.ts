// 状态管理：图片任务、设置、模型状态

import { create } from 'zustand';
import type { BgConfig, ImageFormat, ImageTask, ModelId, ProgressState, ShadowLevel } from '../lib/types';
import { loadSettings, saveSettings } from '../core/model-cache';

interface AppState {
  // 当前任务（v1.0 单图）
  current: ImageTask | null;

  // 进度
  progress: ProgressState;

  // 设置
  modelId: ModelId;
  shadowLevel: ShadowLevel;
  bg: BgConfig;
  feather: number; // 0-5
  downloadFormat: ImageFormat;

  // 操作
  setCurrentTask: (t: ImageTask | null) => void;
  setProgress: (p: ProgressState) => void;
  setModel: (m: ModelId) => void;
  setShadowLevel: (l: ShadowLevel) => void;
  setBg: (bg: BgConfig) => void;
  setFeather: (f: number) => void;
  setDownloadFormat: (f: ImageFormat) => void;
  updateCurrentTask: (patch: Partial<ImageTask>) => void;
}

const persisted = loadSettings();

export const useAppStore = create<AppState>((set, get) => ({
  current: null,
  progress: { stage: 'idle', percent: 0, message: '待命' },
  modelId: persisted.lastModel ?? 'u2netp',
  shadowLevel: (persisted.lastShadowLevel ?? 0) as ShadowLevel,
  bg: {
    type: (persisted.lastBgType as BgConfig['type']) ?? 'transparent',
    color: persisted.lastBgColor ?? '#ffffff',
    imageBlob: null,
  },
  feather: persisted.lastFeather ?? 0,
  downloadFormat: 'png',

  setCurrentTask: (t) => set({ current: t }),
  setProgress: (p) => set({ progress: p }),
  setModel: (m) => {
    set({ modelId: m });
    persist(get());
  },
  setShadowLevel: (l) => {
    set({ shadowLevel: l });
    persist(get());
  },
  setBg: (bg) => {
    set({ bg });
    persist(get());
  },
  setFeather: (f) => {
    set({ feather: f });
    persist(get());
  },
  setDownloadFormat: (f) => set({ downloadFormat: f }),
  updateCurrentTask: (patch) => {
    const cur = get().current;
    if (!cur) return;
    set({ current: { ...cur, ...patch } });
  },
}));

function persist(s: AppState) {
  saveSettings({
    lastModel: s.modelId,
    lastShadowLevel: s.shadowLevel,
    lastBgType: s.bg.type === 'image' ? 'color' : s.bg.type,
    lastBgColor: s.bg.color,
    lastFeather: s.feather,
  });
}
