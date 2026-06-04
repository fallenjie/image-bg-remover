// 背景合成：把 alpha 蒙版应用到原图上
// 支持：透明 / 纯色 / 自定义颜色

import type { BgConfig } from '../lib/types';
import { hexToRgb } from '../lib/utils';

export interface ComposeResult {
  canvas: HTMLCanvasElement;
  blob: Promise<Blob>;
}

export interface ComposeInput {
  source: ImageData; // 原图 RGBA
  mask: Uint8Array; // alpha 蒙版
  bg: BgConfig;
  /** 输出格式：'png' | 'jpg' | 'webp'，决定合成方式 */
  format: 'png' | 'jpg' | 'webp';
}

/**
 * 把 ImageData 绘制到 canvas（供后续展示/导出）
 */
export function imageDataToCanvas(id: ImageData): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = id.width;
  c.height = id.height;
  const ctx = c.getContext('2d')!;
  ctx.putImageData(id, 0, 0);
  return c;
}

/**
 * 合成：将 mask 应用到 source，输出 ImageData
 * - bg.type === 'transparent': 保留 alpha
 * - 其他: 输出不透明图（RGB = bg * (1-α) + src * α）
 */
export function composeImage(input: ComposeInput): ImageData {
  const { source, mask, bg } = input;
  const { width, height, data } = source;
  const out = new ImageData(width, height);
  const outData = out.data;

  let bgR = 255, bgG = 255, bgB = 255;
  let isTransparent = bg.type === 'transparent';

  if (bg.type === 'color' || bg.type === 'white' || bg.type === 'black') {
    const c = bg.type === 'white' ? '#ffffff' : bg.type === 'black' ? '#000000' : bg.color;
    [bgR, bgG, bgB] = hexToRgb(c);
  }

  if (isTransparent) {
    // 仅替换 alpha
    for (let i = 0; i < width * height; i++) {
      const di = i * 4;
      outData[di] = data[di];
      outData[di + 1] = data[di + 1];
      outData[di + 2] = data[di + 2];
      outData[di + 3] = mask[i];
    }
  } else {
    for (let i = 0; i < width * height; i++) {
      const di = i * 4;
      const a = mask[i] / 255;
      outData[di] = Math.round(bgR * (1 - a) + data[di] * a);
      outData[di + 1] = Math.round(bgG * (1 - a) + data[di + 1] * a);
      outData[di + 2] = Math.round(bgB * (1 - a) + data[di + 2] * a);
      outData[di + 3] = 255;
    }
  }
  return out;
}

/**
 * 将 ImageData 转为指定格式的 Blob
 */
export function imageDataToBlob(id: ImageData, format: 'png' | 'jpg' | 'webp', quality = 0.92): Promise<Blob> {
  const canvas = imageDataToCanvas(id);
  const mime = format === 'jpg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('toBlob failed'));
      },
      mime,
      format === 'png' ? undefined : quality,
    );
  });
}
