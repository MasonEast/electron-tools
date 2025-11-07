# Electron 解压缩软件

基于 Electron 开发的跨平台解压缩工具。

## 📋 项目文档

- **[技术方案](./TECHNICAL_PLAN.md)** - 完整的技术方案和架构设计
- **[快速开始](./QUICK_START.md)** - 项目初始化步骤和示例代码

## 🎯 项目特性

- ✅ 支持多种压缩格式（ZIP、RAR、7Z、TAR、GZ 等）
- ✅ 友好的图形界面
- ✅ 拖拽操作支持
- ✅ 文件预览功能
- ✅ 实时进度显示
- ✅ 跨平台支持（Windows、macOS、Linux）

## 🛠️ 技术栈

- **Electron** - 跨平台桌面应用框架
- **TypeScript** - 类型安全的开发语言
- **React** - UI 框架
- **Ant Design** - UI 组件库
- **yauzl/yazl** - ZIP 格式处理
- **adm-zip** - ZIP 完整解决方案
- **tar-fs** - TAR 格式处理

## 📦 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 开发模式

```bash
npm start
```

### 3. 打包应用

```bash
npm run package
```

## 📁 项目结构

```
electrop-zip/
├── src/
│   ├── main/          # Electron 主进程
│   ├── renderer/      # 渲染进程（前端）
│   ├── preload/       # 预加载脚本
│   └── shared/        # 共享代码
├── public/            # 静态资源
└── dist/              # 构建输出
```

## 📝 开发计划

详见 [技术方案文档](./TECHNICAL_PLAN.md) 中的开发计划章节。

## 📄 许可证

MIT

