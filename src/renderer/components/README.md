# 组件结构说明

## 目录结构

```
src/renderer/
├── components/          # UI 组件
│   ├── Header.tsx      # 头部组件
│   ├── DropZone.tsx    # 拖拽区域组件
│   ├── FileStats.tsx   # 文件统计组件
│   ├── FileList.tsx    # 文件列表组件
│   ├── ProgressCard.tsx # 进度显示组件
│   ├── ExtractTab.tsx  # 解压标签页组件
│   ├── CompressTab.tsx # 压缩标签页组件
│   └── index.ts        # 组件导出索引
├── hooks/              # 自定义 Hooks
│   └── useDragAndDrop.ts # 拖拽处理 Hook
├── utils/              # 工具函数
│   └── fileUtils.ts    # 文件工具函数
├── types/              # 类型定义
│   └── index.ts        # 共享类型
├── App.tsx             # 主应用组件
└── main.tsx            # 应用入口
```

## 组件说明

### Header
- 应用头部，显示标题和图标

### DropZone
- 拖拽区域，显示拖拽提示

### FileStats
- 文件统计信息（文件数量、总大小、压缩率）

### FileList
- 文件列表展示组件

### ProgressCard
- 进度显示卡片

### ExtractTab
- 解压功能标签页，包含完整的解压流程

### CompressTab
- 压缩功能标签页，包含完整的压缩流程

## 使用方式

所有组件都可以从 `components/index.ts` 统一导入，或者单独导入。

