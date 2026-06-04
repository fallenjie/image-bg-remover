// 模型与处理相关的核心类型定义

export type ModelId = 'u2netp' | 'isnet-general-use';

export interface ModelMeta {
  id: ModelId;
  name: string;
  size: string; // 4.7MB / 178MB
  description: string;
}

export const MODELS: Record<ModelId, ModelMeta> = {
  'u2netp': {
    id: 'u2netp',
    name: '默认 (u2netp)',
    size: '4.7 MB',
    description: '日常 SKU、轮廓清晰的商品',
  },
  'isnet-general-use': {
    id: 'isnet-general-use',
    name: '高级 (isnet-general-use)',
    size: '178 MB',
    description: '毛发、半透明、复杂边缘',
  },
};

export type ShadowLevel = 0 | 1 | 2; // 0=关 1=软阴影保留 2=硬阴影去除

export type BgType = 'transparent' | 'white' | 'black' | 'color' | 'image';

export interface BgConfig {
  type: BgType;
  color: string; // hex like '#RRGGBB'
  imageBlob: Blob | null;
}

export type ImageFormat = 'png' | 'jpg' | 'webp';

export type Stage = 'idle' | 'loading-model' | 'inference' | 'postprocess' | 'composing' | 'done' | 'error';

export interface ProgressState {
  stage: Stage;
  percent: number; // 0-100
  message: string;
}

export interface ImageTask {
  id: string;
  file: File;
  width: number;
  height: number;
  originalUrl: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  errorMsg?: string;
  resultBlob?: Blob;
  resultUrl?: string;
}
