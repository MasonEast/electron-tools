# 快速开始指南

## 初始化项目步骤

### 1. 创建 package.json

```bash
npm init -y
```

### 2. 安装核心依赖

```bash
# Electron 核心
npm install --save-dev electron electron-forge

# TypeScript
npm install --save-dev typescript @types/node

# React + UI（如果选择 React 方案）
npm install react react-dom
npm install --save-dev @types/react @types/react-dom
npm install antd @ant-design/icons

# 压缩库
npm install yauzl yazl adm-zip node-stream-zip tar-fs tar

# 构建工具
npm install --save-dev vite @vitejs/plugin-react electron-vite

# 状态管理
npm install zustand
```

### 3. 配置 TypeScript

创建 `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "lib": ["ES2020", "DOM"],
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### 4. 配置 Electron Forge

运行初始化命令：
```bash
npx electron-forge import
```

### 5. 项目结构示例

```
src/
├── main/
│   ├── main.ts          # 主进程入口
│   └── ipc/
│       └── handlers.ts  # IPC 处理器
├── renderer/
│   ├── App.tsx
│   ├── components/
│   └── pages/
└── preload/
    └── preload.ts
```

### 6. 开发脚本

在 `package.json` 中添加：
```json
{
  "scripts": {
    "start": "electron-forge start",
    "package": "electron-forge package",
    "make": "electron-forge make"
  }
}
```

### 7. 第一个功能：ZIP 解压示例

**主进程 (main/ipc/handlers.ts)**:
```typescript
import { ipcMain } from 'electron';
import * as yauzl from 'yauzl';
import * as fs from 'fs';
import * as path from 'path';

ipcMain.handle('extract:zip', async (event, filePath: string, destPath: string) => {
  return new Promise((resolve, reject) => {
    yauzl.open(filePath, { lazyEntries: true }, (err, zipfile) => {
      if (err) return reject(err);
      
      zipfile.readEntry();
      zipfile.on('entry', (entry) => {
        const fullPath = path.join(destPath, entry.fileName);
        
        if (/\/$/.test(entry.fileName)) {
          // 目录
          fs.mkdirSync(fullPath, { recursive: true });
          zipfile.readEntry();
        } else {
          // 文件
          zipfile.openReadStream(entry, (err, readStream) => {
            if (err) return reject(err);
            const writeStream = fs.createWriteStream(fullPath);
            readStream.pipe(writeStream);
            writeStream.on('close', () => zipfile.readEntry());
          });
        }
      });
      
      zipfile.on('end', () => resolve(true));
      zipfile.on('error', reject);
    });
  });
});
```

**预加载脚本 (preload/preload.ts)**:
```typescript
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  extractZip: (filePath: string, destPath: string) =>
    ipcRenderer.invoke('extract:zip', filePath, destPath),
});
```

**渲染进程 (renderer/App.tsx)**:
```typescript
import React from 'react';

declare global {
  interface Window {
    electronAPI: {
      extractZip: (filePath: string, destPath: string) => Promise<boolean>;
    };
  }
}

function App() {
  const handleExtract = async () => {
    const result = await window.electronAPI.extractZip(
      '/path/to/file.zip',
      '/path/to/destination'
    );
    console.log('解压完成:', result);
  };

  return (
    <div>
      <button onClick={handleExtract}>解压 ZIP 文件</button>
    </div>
  );
}

export default App;
```

## 下一步

1. 按照技术方案文档逐步实现功能
2. 先实现 ZIP 格式，再扩展其他格式
3. 完善 UI 界面和用户体验
4. 添加错误处理和进度显示

