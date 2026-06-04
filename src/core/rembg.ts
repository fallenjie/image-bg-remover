// rembg 包装层
// 通过 @bunnio/rembg-web 完成模型加载 + 推理，并提供 alpha mask 接口

import { remove as rembgRemove, newSession, clearModelCache, imageUtils, rembgConfig } from '@bunnio/rembg-web';
import type { ModelId, ProgressState } from '../lib/types';

// 配置模型从相对路径加载
// （默认是 /models，在子路径部署下会指向错误位置）
rembgConfig.setBaseUrl('./models');

const MODEL_MAP: Record<ModelId, string> = {
  'u2netp': 'u2netp',
  'isnet-general-use': 'isnet-general-use',
};

let currentModel: ModelId | null = null;
let sessionPromise: Promise<unknown> | null = null;

function mapStage(step: string, progress: number): ProgressState {
  switch (step) {
    case 'downloading':
      return { stage: 'loading-model', percent: Math.min(progress, 50), message: `正在下载模型 ${progress}%` };
    case 'processing':
      return { stage: 'inference', percent: 50 + Math.min(progress, 40) * 0.4, message: `推理中 ${progress}%` };
    case 'postprocessing':
      return { stage: 'postprocess', percent: 90 + progress * 0.1, message: '后处理中…' };
    case 'complete':
      return { stage: 'done', percent: 100, message: '完成' };
    default:
      return { stage: 'inference', percent: progress, message: `${step} ${progress}%` };
  }
}

/**
 * 预热模型（懒加载）。返回当前 model id。
 */
export async function ensureModel(
  modelId: ModelId,
  onProgress?: (s: ProgressState) => void,
): Promise<void> {
  if (currentModel === modelId && sessionPromise) {
    // 已预热过，等待完成
    await sessionPromise;
    return;
  }
  onProgress?.({ stage: 'loading-model', percent: 5, message: '准备加载模型…' });
  const rembgModel = MODEL_MAP[modelId];
  sessionPromise = newSession(rembgModel, undefined, {
    onProgress: (info) => {
      onProgress?.(mapStage(info.step, info.progress));
    },
  });
  await sessionPromise;
  currentModel = modelId;
}

/**
 * 推理：输入 File/Blob，输出 alpha 蒙版（Uint8Array，长度 W*H，值 0-255）
 */
export async function runInference(
  file: File | Blob,
  modelId: ModelId,
  onProgress?: (s: ProgressState) => void,
): Promise<{ mask: Uint8Array; width: number; height: number }> {
  await ensureModel(modelId, onProgress);
  onProgress?.({ stage: 'inference', percent: 55, message: '正在解析图片…' });

  // 仅蒙版
  const maskBlob = await rembgRemove(file, {
    onlyMask: true,
    onProgress: (info) => {
      onProgress?.(mapStage(info.step, info.progress));
    },
  });

  onProgress?.({ stage: 'postprocess', percent: 92, message: '解码蒙版…' });
  // mask 是一张单通道 PNG，需要解码回 Uint8Array
  const bmp = await createImageBitmap(maskBlob);
  const c = document.createElement('canvas');
  c.width = bmp.width;
  c.height = bmp.height;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(bmp, 0, 0);
  const bitmap = ctx.getImageData(0, 0, bmp.width, bmp.height);
  bmp.close?.();
  void imageUtils; // 保留引用，未来可能用到

  const { width, height } = bitmap;
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    // PNG 灰度图：R = G = B，取 R 通道即可
    mask[i] = bitmap.data[i * 4];
  }
  onProgress?.({ stage: 'done', percent: 100, message: '推理完成' });
  return { mask, width, height };
}

/**
 * 清理模型缓存（v1.0 仅作为调试接口）
 */
export async function resetModelCache(): Promise<void> {
  await clearModelCache();
  currentModel = null;
  sessionPromise = null;
}
