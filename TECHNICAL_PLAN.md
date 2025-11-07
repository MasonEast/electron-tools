# Electron 解压缩软件技术方案

## 1. 项目概述

### 1.1 项目目标
开发一个基于 Electron 的跨平台解压缩软件，支持常见的压缩格式（ZIP、RAR、7Z、TAR、GZ 等），提供友好的图形界面和流畅的用户体验。

### 1.2 核心特性
- 支持多种压缩格式的解压
- 支持压缩文件创建
- 拖拽操作支持
- 文件预览功能
- 进度显示
- 多语言支持（中文、英文）
- 跨平台支持（Windows、macOS、Linux）

## 2. 技术栈选择

### 2.1 核心技术
- **Electron**: 跨平台桌面应用框架
- **Node.js**: 后端运行时环境
- **TypeScript**: 类型安全的开发语言
- **React**: UI 框架（可选，也可使用 Vue 或原生 HTML）
- **Electron Forge / Electron Builder**: 应用打包工具

### 2.2 压缩/解压库
- **yauzl**: ZIP 文件解压（纯 JavaScript，性能好）
- **yazl**: ZIP 文件压缩
- **node-7z**: 7Z 格式支持（需要系统安装 7-Zip）
- **node-stream-zip**: 流式 ZIP 处理（大文件友好）
- **tar-fs**: TAR 格式支持
- **node-tar**: TAR 格式压缩/解压
- **adm-zip**: ZIP 格式的完整解决方案（压缩+解压）

### 2.3 UI 框架选择
**方案 A: React + Ant Design / Material-UI**
- 优点：组件丰富，生态完善
- 缺点：打包体积较大

**方案 B: Vue 3 + Element Plus**
- 优点：轻量级，性能好
- 缺点：Electron 集成相对较少

**方案 C: 原生 HTML + CSS + JavaScript**
- 优点：体积最小，性能最优
- 缺点：开发效率较低

**推荐方案**: React + Ant Design（开发效率高，UI 美观）

### 2.4 状态管理
- **Zustand** 或 **Jotai**: 轻量级状态管理
- **React Context**: 简单场景使用

### 2.5 构建工具
- **Vite**: 快速构建工具（推荐）
- **Webpack**: 传统构建工具

## 3. 项目架构设计

### 3.1 目录结构
```
electrop-zip/
├── src/
│   ├── main/                 # Electron 主进程
│   │   ├── main.ts          # 主进程入口
│   │   ├── window.ts        # 窗口管理
│   │   └── ipc/             # IPC 通信处理
│   ├── renderer/            # 渲染进程（前端）
│   │   ├── components/      # React 组件
│   │   ├── pages/           # 页面组件
│   │   ├── hooks/           # 自定义 Hooks
│   │   ├── utils/           # 工具函数
│   │   ├── store/           # 状态管理
│   │   └── App.tsx          # 应用入口
│   ├── shared/              # 共享代码
│   │   ├── types/           # TypeScript 类型定义
│   │   └── constants/       # 常量定义
│   └── preload/             # 预加载脚本
│       └── preload.ts       # 暴露安全的 API
├── public/                   # 静态资源
├── dist/                     # 构建输出
├── package.json
├── tsconfig.json
├── vite.config.ts
└── electron-forge.config.js  # Electron 打包配置
```

### 3.2 进程通信架构

```
渲染进程 (Renderer)         主进程 (Main)
     │                        │
     │  IPC 请求              │
     ├───────────────────────>│
     │                        │ 文件系统操作
     │                        ├─────────────> Node.js FS
     │                        │
     │                        │ 压缩/解压操作
     │                        ├─────────────> 压缩库
     │                        │
     │  IPC 响应              │
     │<───────────────────────┤
     │                        │
```

### 3.3 核心模块划分

#### 3.3.1 主进程模块
- **窗口管理**: 创建和管理应用窗口
- **文件系统**: 文件/文件夹的读取、写入、删除
- **压缩解压引擎**: 调用压缩库处理文件
- **IPC 处理**: 处理渲染进程的请求
- **系统集成**: 文件关联、右键菜单等

#### 3.3.2 渲染进程模块
- **文件选择器**: 选择压缩文件或目标文件夹
- **文件列表**: 显示压缩文件内容
- **进度显示**: 显示压缩/解压进度
- **设置界面**: 应用配置
- **拖拽处理**: 拖拽文件到应用

## 4. 功能详细设计

### 4.1 解压功能
- **支持格式**: ZIP, RAR, 7Z, TAR, GZ, BZ2, XZ
- **功能特性**:
  - 选择压缩文件
  - 预览压缩文件内容
  - 选择解压目标路径
  - 显示解压进度
  - 支持解压到当前目录或指定目录
  - 支持选择性解压（选择部分文件）

### 4.2 压缩功能
- **支持格式**: ZIP, TAR, GZ
- **功能特性**:
  - 选择要压缩的文件/文件夹
  - 设置压缩级别
  - 设置压缩文件名
  - 显示压缩进度
  - 支持密码保护（ZIP）

### 4.3 用户体验功能
- **拖拽支持**: 拖拽文件到窗口自动识别
- **右键菜单**: 集成到系统右键菜单（可选）
- **文件预览**: 预览压缩文件内容
- **历史记录**: 记录最近打开的文件
- **主题切换**: 支持深色/浅色主题

## 5. 技术实现要点

### 5.1 IPC 通信设计

**主进程暴露的 API**:
```typescript
// 解压文件
ipcMain.handle('extract:start', async (event, options) => {
  // options: { filePath, destPath, files? }
})

// 压缩文件
ipcMain.handle('compress:start', async (event, options) => {
  // options: { files, destPath, format, level }
})

// 读取压缩文件内容
ipcMain.handle('archive:read', async (event, filePath) => {
  // 返回文件列表
})

// 选择文件/文件夹
ipcMain.handle('dialog:open', async (event, options) => {
  // 使用 Electron dialog API
})
```

### 5.2 进度更新机制

使用 Electron 的 IPC 双向通信：
- 主进程通过 `webContents.send()` 发送进度更新
- 渲染进程通过 `ipcRenderer.on()` 监听进度事件

### 5.3 大文件处理

- 使用流式处理避免内存溢出
- 分块读取和写入
- 显示详细进度信息

### 5.4 错误处理

- 统一的错误处理机制
- 用户友好的错误提示
- 错误日志记录

## 6. 开发计划

### 阶段一：项目初始化（1-2 天）
- [ ] 初始化 Electron 项目
- [ ] 配置 TypeScript、Vite
- [ ] 搭建基础项目结构
- [ ] 配置开发环境

### 阶段二：核心功能开发（5-7 天）
- [ ] 实现 ZIP 格式解压
- [ ] 实现 ZIP 格式压缩
- [ ] 实现文件选择器
- [ ] 实现进度显示
- [ ] 实现基础 UI

### 阶段三：扩展功能（3-5 天）
- [ ] 支持更多格式（7Z、RAR、TAR）
- [ ] 实现文件预览
- [ ] 实现拖拽功能
- [ ] 实现设置界面

### 阶段四：优化和测试（2-3 天）
- [ ] 性能优化
- [ ] 错误处理完善
- [ ] UI/UX 优化
- [ ] 跨平台测试

### 阶段五：打包和发布（1-2 天）
- [ ] 配置打包工具
- [ ] 生成安装包
- [ ] 代码签名（可选）
- [ ] 发布准备

## 7. 依赖项清单

### 7.1 核心依赖
```json
{
  "electron": "^28.0.0",
  "electron-forge": "^7.0.0",
  "typescript": "^5.0.0"
}
```

### 7.2 压缩/解压库
```json
{
  "yauzl": "^2.10.0",
  "yazl": "^2.5.1",
  "adm-zip": "^0.5.10",
  "node-stream-zip": "^1.15.0",
  "tar-fs": "^3.0.0",
  "tar": "^6.2.0"
}
```

### 7.3 UI 框架（React 方案）
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "antd": "^5.12.0",
  "@ant-design/icons": "^5.2.0"
}
```

### 7.4 开发工具
```json
{
  "vite": "^5.0.0",
  "@vitejs/plugin-react": "^4.2.0",
  "electron-vite": "^1.0.0"
}
```

### 7.5 工具库
```json
{
  "zustand": "^4.4.0",
  "dayjs": "^1.11.0",
  "classnames": "^2.3.0"
}
```

## 8. 性能考虑

### 8.1 内存管理
- 使用流式处理大文件
- 及时释放不需要的资源
- 限制并发操作数量

### 8.2 UI 响应性
- 使用 Web Workers 处理耗时操作（可选）
- 防抖和节流优化
- 虚拟滚动（大文件列表）

### 8.3 打包优化
- 代码分割
- Tree Shaking
- 压缩资源文件

## 9. 安全考虑

### 9.1 文件路径安全
- 验证文件路径，防止路径遍历攻击
- 限制文件操作范围

### 9.2 内容安全策略（CSP）
- 配置严格的 CSP
- 禁用不安全的 Node.js API 在渲染进程

### 9.3 密码保护
- 安全存储密码（如果实现密码功能）
- 不在日志中记录敏感信息

## 10. 后续扩展方向

- 云存储集成（解压到云盘）
- 批量处理功能
- 压缩文件修复
- 文件加密/解密
- 插件系统
- 自动更新功能

## 11. 参考资源

- Electron 官方文档: https://www.electronjs.org/
- yauzl 文档: https://github.com/thejoshwolfe/yauzl
- React 文档: https://react.dev/
- Ant Design 文档: https://ant.design/

