// 模型缓存状态查询
// @bunnio/rembg-web 内部已用 IndexedDB 缓存模型文件，
// 这里只提供一个 status 提示，并在 settings 持久化最近使用的模型

const STORAGE_KEY = 'image-bg-remover:settings:v1';

export interface PersistedSettings {
  lastModel?: 'u2netp' | 'isnet-general-use';
  lastShadowLevel?: 0 | 1 | 2;
  lastBgType?: 'transparent' | 'white' | 'black' | 'color';
  lastBgColor?: string;
  lastFeather?: number;
}

export function loadSettings(): PersistedSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PersistedSettings;
  } catch {
    return {};
  }
}

export function saveSettings(s: PersistedSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore quota errors */
  }
}
