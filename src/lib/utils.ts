// 通用工具：className 合并、Toast、文件下载等

import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function hexToRgb(hex: string): [number, number, number] {
  const m = hex.replace('#', '').match(/.{1,2}/g);
  if (!m) return [255, 255, 255];
  const [r, g, b] = m.map((x) => parseInt(x, 16));
  return [r, g, b];
}

export function isImageFile(file: File): boolean {
  return /^image\/(jpeg|jpg|png|webp|bmp)$/i.test(file.type);
}

export function sanitizeFilename(name: string): string {
  return name.replace(/\.[^.]+$/, '').replace(/[^\w一-龥-]/g, '_');
}
