# image-bg-remover

> 纯前端、零上传、零成本的图片白底去除工具 — v1.0

基于 `@bunnio/rembg-web` + `onnxruntime-web`，所有推理在浏览器内完成，商品图不离开本机。

## ✨ 核心特性

- 🖼️ **单图上传**：点击 / 拖拽 / `Ctrl+V` 粘贴 三种方式
- 🤖 **双模型可选**：
  - `u2netp`（默认 4.7MB）— 日常 SKU，CPU 也能跑
  - `isnet-general-use`（高级 178MB）— 毛发、半透明、复杂边缘
- 🎨 **背景替换**：透明 / 白 / 黑 / 纯色 / 自定义 HEX
- 🌑 **阴影三档**：
  - **关**：原样保留（化妆品悬浮感、玻璃制品）
  - **软保留**：淡化椭圆暗影（通用商品图）
  - **硬去除**：完全清除（电商严格白底）
- ✨ **边缘羽化**：0-5 px 滑块，3×3 高斯近似
- 💾 **多格式下载**：PNG（透明）/ JPG（白底 95%）/ WebP（90%）
- 📱 **响应式**：桌面双栏 / 平板上下双栏 / 手机单栏

## 🛠️ 技术栈

| 层 | 选型 |
| --- | --- |
| UI | React 19 + TypeScript 6 |
| 构建 | Vite 8 |
| 状态 | Zustand 5 |
| 样式 | Tailwind CSS 3 |
| 抠图 | `@bunnio/rembg-web` 1.x |
| 推理 | `onnxruntime-web` 1.26 |
| 组件 | Radix UI（Tabs / Slider / Toast） |
| 图标 | lucide-react |
| 持久化 | localStorage（设置项）+ IndexedDB（模型缓存，rembg-web 内置） |

## 📂 目录结构

```
image-bg-remover/
├── public/                         # 静态资源（favicon 等）
├── src/
│   ├── components/                 # UI 组件
│   │   ├── Header.tsx              # 顶部 Logo + 模型切换
│   │   ├── DropZone.tsx            # 拖拽 / 点击 / 粘贴入口
│   │   ├── PreviewPane.tsx         # 原图 / 结果预览 + 对比
│   │   ├── ControlPanel.tsx        # 右侧设置面板
│   │   ├── BackgroundPicker.tsx    # 背景色选择
│   │   ├── ShadowSwitch.tsx        # 阴影三档开关
│   │   ├── FeatherSlider.tsx       # 羽化滑块
│   │   ├── DownloadButton.tsx      # 下载按钮 + 格式下拉
│   │   ├── ProgressBar.tsx         # 阶段 + 进度条
│   │   └── ToastContainer.tsx      # 全局 Toast
│   ├── core/                       # 算法实现
│   │   ├── rembg.ts                # 包装 @bunnio/rembg-web
│   │   ├── shadow.ts               # 三档阴影（BFS 连通域 + 距离变换 + 形态学）
│   │   ├── feather.ts              # 3×3 高斯模糊
│   │   ├── compose.ts              # 背景合成
│   │   ├── pipeline.ts             # 单图全流程编排
│   │   └── model-cache.ts          # 设置项持久化
│   ├── store/
│   │   └── app.ts                  # Zustand store
│   ├── lib/
│   │   ├── types.ts                # 共享类型
│   │   ├── utils.ts                # 工具函数
│   │   └── toast.ts                # Toast 事件总线
│   ├── App.tsx                     # 根组件
│   └── main.tsx                    # 入口
├── PRD.md                          # 产品需求文档
├── tailwind.config.js
├── postcss.config.js
├── vite.config.ts
└── package.json
```

## 🚀 启动

```bash
# 安装依赖
npm install

# 开发服务器
npm run dev
# → http://127.0.0.1:7891/ （如 7890 空闲则使用 7890；详见 vite.config.ts）

# 类型检查 + 生产构建
npm run build

# 预览生产构建
npm run preview
```

> 注：开发服务器默认端口配置为 `7890`（见 `vite.config.ts`），如被占用会自动递增。
> Windows 下 `localhost` 可能解析到 IPv6 失败，请用 `127.0.0.1` 访问。

## 🧠 阴影三档算法

实现细节见 [`src/core/shadow.ts`](src/core/shadow.ts) 与 [PRD §6](#)。

| 档位 | 关键步骤 |
| --- | --- |
| 关 | `mask_out = mask_in` |
| 软保留 | 二值化 → BFS 连通域 → 主体腐蚀 4px → 距离变换 → 阴影区按距离主体核心的远近衰减（×(1−d/30)×0.3）|
| 硬去除 | 形态学开运算 r=3 → 阈值 0.5 → 保留最大连通域 |

## 📐 性能指标（开发期参考）

| 操作 | 目标 |
| --- | --- |
| 默认模型 + 2000×2000 | < 4s |
| 高级模型 + 2000×2000 | < 12s |
| 单图上限 | 4096×4096 / 20MB |
| 首屏加载（含 u2netp 4.7MB） | < 12s @ 4G |

## ⚠️ 已知问题（v1.0）

1. **同步推理**：v1.0 走主线程同步推理（按 PRD 简化），4K 大图可能短暂卡顿；v1.1 迁到 `rembg.worker.ts`。
2. **首次模型下载**：u2netp 4.7MB / isnet 178MB 首次需下载；之后由 `rembg-web` 自动缓存到 IndexedDB。
3. **HEIC 不支持**：iPhone HEIC 格式需先用系统"转存为 JPG"。
4. **端口冲突**：本机如有多个 Vite 项目，可能需要调整 `vite.config.ts` 中的 `port`。
5. **`localhost` 解析**：Windows 上 `localhost` 可能解析到 IPv6 导致 fetch 失败，请用 `127.0.0.1`。
6. **下载按钮初始 disabled**：等待首张图处理完成后才能下载。

## 🔮 后续路线（v1.1+）

- 批量队列（最多 20 张，串行处理）+ ZIP 打包
- 局部笔刷修复（保留 / 擦除）
- 历史记录（IndexedDB 最近 20 张）
- PWA 离线可用
- Worker 化（`rembg.worker.ts` / `postprocess.worker.ts`）

## 📜 License

MIT
