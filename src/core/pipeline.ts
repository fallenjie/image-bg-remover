// 核心处理流程：单图全流程串联
// File → loadImage → runInference → applyShadow → feather → compose → blob

import { useAppStore } from '../store/app';
import { runInference } from './rembg';
import { applyShadow } from './shadow';
import { featherMask } from './feather';
import { composeImage, imageDataToBlob } from './compose';
import { toastBus } from '../lib/toast';
import type { ImageFormat, ImageTask } from '../lib/types';

async function fileToImageData(file: File | Blob): Promise<ImageData> {
  const url = URL.createObjectURL(file);
  try {
    const bmp = await createImageBitmap(file);
    const c = document.createElement('canvas');
    c.width = bmp.width;
    c.height = bmp.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(bmp, 0, 0);
    return ctx.getImageData(0, 0, bmp.width, bmp.height);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * 完整处理 pipeline
 * 输入当前任务 + 设置，输出合成后的 Blob
 */
export async function processCurrent(): Promise<Blob | null> {
  const store = useAppStore.getState();
  const task = store.current;
  if (!task) return null;

  try {
    store.updateCurrentTask({ status: 'processing', errorMsg: undefined });
    store.setProgress({ stage: 'loading-model', percent: 0, message: '准备中…' });

    // 1. 解码原图
    const t0 = performance.now();
    const source = await fileToImageData(task.file);

    // 2. 推理
    const { mask, width, height } = await runInference(task.file, store.modelId, (p) =>
      store.setProgress(p),
    );

    // 3. 阴影
    const t1 = performance.now();
    store.setProgress({ stage: 'postprocess', percent: 88, message: '阴影处理…' });
    const shadowed = applyShadow(mask, width, height, store.shadowLevel);

    // 4. 羽化
    const feathered = featherMask(shadowed, width, height, store.feather);

    // 5. 合成
    store.setProgress({ stage: 'composing', percent: 94, message: '合成中…' });

    // 决定输出格式
    const format: ImageFormat =
      store.bg.type === 'transparent'
        ? 'png'
        : store.downloadFormat === 'png'
        ? 'png'
        : store.downloadFormat;

    const composed = composeImage({ source, mask: feathered, bg: store.bg, format });
    const blob = await imageDataToBlob(composed, format, format === 'webp' ? 0.9 : 0.92);
    const url = URL.createObjectURL(blob);

    const t2 = performance.now();
    const elapsed = ((t2 - t0) / 1000).toFixed(2);
    void t1;

    store.setProgress({ stage: 'done', percent: 100, message: `完成 · 用时 ${elapsed}s` });
    store.updateCurrentTask({ status: 'done', resultBlob: blob, resultUrl: url });
    return blob;
  } catch (e) {
    const err = e as Error;
    store.setProgress({ stage: 'error', percent: 0, message: err.message });
    store.updateCurrentTask({ status: 'error', errorMsg: err.message });
    toastBus.push(`处理失败：${err.message}`, 'error', 5000);
    return null;
  }
}

/**
 * 启动 pipeline 的 effect hook 调用
 */
export function maybeReprocess(prevTask: ImageTask | null, nextTask: ImageTask | null) {
  if (nextTask && nextTask !== prevTask) {
    void processCurrent();
  }
}
