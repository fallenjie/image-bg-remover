// 边缘羽化：3x3 高斯模糊，sigma = radius / 2
// 注意：要求 radius ∈ [0, 5]

/**
 * 对 alpha 蒙版做 3x3 高斯模糊（sigma = radius / 2）
 * - radius = 0: 原样返回
 * - radius > 0: 重复 ceil(radius) 次 3x3 模糊，效果近似更大 sigma
 */
export function featherMask(mask: Uint8Array, w: number, h: number, radius: number): Uint8Array {
  if (radius <= 0) {
    const out = new Uint8Array(mask.length);
    out.set(mask);
    return out;
  }
  const sigma = Math.max(0.5, radius / 2);
  // 重复次数：让 sigma 与重复次数乘积近似
  const passes = Math.max(1, Math.ceil(sigma));
  let current = new Uint8Array(mask.length);
  current.set(mask);
  for (let p = 0; p < passes; p++) {
    current = blur3x3(current, w, h);
  }
  return current;
}

function blur3x3(src: Uint8Array, w: number, h: number): Uint8Array<ArrayBuffer> {
  // 高斯核 (1, 2, 1) x (1, 2, 1) / 16
  const tmp = new Uint8Array(new ArrayBuffer(src.length));
  const out = new Uint8Array(new ArrayBuffer(src.length));
  // 水平
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const a = x > 0 ? src[i - 1] : src[i];
      const b = src[i];
      const c = x < w - 1 ? src[i + 1] : src[i];
      tmp[i] = (a + 2 * b + c + 2) >> 2;
    }
  }
  // 垂直
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const a = y > 0 ? tmp[i - w] : tmp[i];
      const b = tmp[i];
      const c = y < h - 1 ? tmp[i + w] : tmp[i];
      out[i] = (a + 2 * b + c + 2) >> 2;
    }
  }
  return out;
}
