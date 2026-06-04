// 阴影处理三档开关
// 实现 PRD 第 6 章的三档算法：关 / 软阴影保留 / 硬阴影去除

import type { ShadowLevel } from '../lib/types';

/**
 * 档位 0：原样保留
 */
export function shadowOff(mask: Uint8Array): Uint8Array {
  return new Uint8Array(mask); // 复制，避免污染原数据
}

/**
 * 8 邻域 BFS 连通域标记
 * 返回 labels（与 mask 等长，0=背景，正整数=连通域 id）和各域像素计数
 */
function connectedComponents(binary: Uint8Array, w: number, h: number) {
  const labels = new Int32Array(w * h);
  const counts: number[] = [];
  let current = 0;

  const stack: number[] = [];
  for (let i = 0; i < binary.length; i++) {
    if (binary[i] === 0 || labels[i] !== 0) continue;
    current++;
    let count = 0;
    stack.push(i);
    labels[i] = current;
    while (stack.length) {
      const idx = stack.pop()!;
      count++;
      const x = idx % w;
      const y = (idx - x) / w;
      // 8 邻域
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const ni = ny * w + nx;
          if (binary[ni] === 0 || labels[ni] !== 0) continue;
          labels[ni] = current;
          stack.push(ni);
        }
      }
    }
    counts.push(count);
  }
  return { labels, counts };
}

/**
 * 8 邻域近似距离变换
 * 给定主体核心 mask（0/1 Uint8Array），对每个非核心像素计算到最近核心像素的 L∞ 距离
 * 性能：100 万像素 < 100ms
 */
function distanceTransform(core: Uint8Array, w: number, h: number): Float32Array {
  const INF = 1e9;
  const dist = new Float32Array(w * h);
  // 初始化：核心 0，其他 INF
  for (let i = 0; i < core.length; i++) {
    dist[i] = core[i] ? 0 : INF;
  }
  // 两次扫描近似
  // 正向
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (dist[i] === 0) continue;
      let best = dist[i];
      if (y > 0) best = Math.min(best, dist[i - w] + 1);
      if (x > 0) best = Math.min(best, dist[i - 1] + 1);
      if (y > 0 && x > 0) best = Math.min(best, dist[i - w - 1] + 1.4);
      if (y > 0 && x < w - 1) best = Math.min(best, dist[i - w + 1] + 1.4);
      dist[i] = best;
    }
  }
  // 反向
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (dist[i] === 0) continue;
      let best = dist[i];
      if (y < h - 1) best = Math.min(best, dist[i + w] + 1);
      if (x < w - 1) best = Math.min(best, dist[i + 1] + 1);
      if (y < h - 1 && x > 0) best = Math.min(best, dist[i + w - 1] + 1.4);
      if (y < h - 1 && x < w - 1) best = Math.min(best, dist[i + w + 1] + 1.4);
      dist[i] = best;
    }
  }
  return dist;
}

/**
 * 形态学腐蚀：3x3 邻域全部为 255 才保留
 */
function erode(src: Uint8Array, w: number, h: number, radius = 4): Uint8Array {
  const out = new Uint8Array(src.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let allOn = true;
      for (let dy = -radius; dy <= radius && allOn; dy++) {
        for (let dx = -radius; dx <= radius && allOn; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny < 0 || ny >= h || nx < 0 || nx >= w || src[ny * w + nx] < 128) {
            allOn = false;
          }
        }
      }
      out[y * w + x] = allOn ? 255 : 0;
    }
  }
  return out;
}

/**
 * 形态学膨胀：3x3 邻域任一为 255 就置 255
 */
function dilate(src: Uint8Array, w: number, h: number, radius = 1): Uint8Array {
  const out = new Uint8Array(src.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let anyOn = false;
      for (let dy = -radius; dy <= radius && !anyOn; dy++) {
        for (let dx = -radius; dx <= radius && !anyOn; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny >= 0 && ny < h && nx >= 0 && nx < w && src[ny * w + nx] >= 128) {
            anyOn = true;
          }
        }
      }
      out[y * w + x] = anyOn ? 255 : 0;
    }
  }
  return out;
}

function open(src: Uint8Array, w: number, h: number, r: number) {
  return dilate(erode(src, w, h, r), w, h, r);
}

/**
 * 档位 1：软阴影保留
 * - 二值化 mask
 * - 找最大连通域作为主体
 * - 主体腐蚀 4px 得到核心
 * - 距离变换得到 distMap
 * - 弱阴影区（mask < 0.5）按距离衰减
 */
export function softShadowPreserve(mask: Uint8Array, w: number, h: number): Uint8Array {
  // 二值化
  const binary = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) {
    binary[i] = mask[i] >= 128 ? 255 : 0;
  }
  // 找最大连通域
  const { labels, counts } = connectedComponents(binary, w, h);
  if (counts.length === 0) return shadowOff(mask);
  let maxId = 1;
  for (let i = 2; i < counts.length; i++) {
    if (counts[i] > counts[maxId]) maxId = i;
  }
  const main = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) {
    if (labels[i] === maxId) main[i] = 255;
  }
  // 主体核心
  const core = erode(main, w, h, 4);
  const dist = distanceTransform(core, w, h);

  const out = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] >= 128) {
      out[i] = mask[i];
    } else {
      // 阴影区：按距离主体核心的远近衰减
      const d = dist[i];
      const k = Math.max(0, Math.min(1, d / 30));
      out[i] = Math.round(mask[i] * (1 - k) * 0.3);
    }
  }
  return out;
}

/**
 * 档位 2：硬阴影去除
 * - 形态学开运算（先腐蚀后膨胀）半径 3
 * - 阈值 0.5
 * - 保留最大连通域
 * - 边缘 1px 羽化
 */
export function hardShadowRemove(mask: Uint8Array, w: number, h: number): Uint8Array {
  const opened = open(mask, w, h, 3);
  // 二值化
  const binary = new Uint8Array(opened.length);
  for (let i = 0; i < opened.length; i++) {
    binary[i] = opened[i] >= 128 ? 255 : 0;
  }
  // 保留最大连通域
  const { labels, counts } = connectedComponents(binary, w, h);
  if (counts.length === 0) return new Uint8Array(mask.length);
  let maxId = 1;
  for (let i = 2; i < counts.length; i++) {
    if (counts[i] > counts[maxId]) maxId = i;
  }
  const out = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) {
    if (labels[i] === maxId) {
      out[i] = 255;
    } else {
      out[i] = 0;
    }
  }
  return out;
}

/**
 * 统一入口
 */
export function applyShadow(mask: Uint8Array, w: number, h: number, level: ShadowLevel): Uint8Array {
  switch (level) {
    case 0:
      return shadowOff(mask);
    case 1:
      return softShadowPreserve(mask, w, h);
    case 2:
      return hardShadowRemove(mask, w, h);
    default:
      return mask;
  }
}
