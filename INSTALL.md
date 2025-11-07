# 安装和运行指南

## 1. 安装依赖

```bash
npm install
```

## 2. 启动开发服务器

```bash
npm start
```

这个命令会：
- 启动 Vite 开发服务器（渲染进程）
- 启动 Electron 应用（主进程）
- 自动打开开发者工具

## 3. 打包应用

```bash
# 打包应用（不生成安装包）
npm run package

# 生成安装包
npm run make
```

## 项目结构说明

- `src/main/` - Electron 主进程代码
- `src/renderer/` - React 渲染进程代码（前端 UI）
- `src/preload/` - 预加载脚本（桥接主进程和渲染进程）
- `src/shared/` - 共享代码和类型定义

## 开发注意事项

1. 主进程代码修改后需要重启应用
2. 渲染进程代码支持热更新
3. 预加载脚本修改后需要重启应用

## 常见问题

### 端口冲突
如果 5173 端口被占用，Vite 会自动使用其他端口，Electron 会自动连接。

### 预加载脚本路径错误
确保 `forge.config.ts` 中的配置正确，预加载脚本路径由 Electron Forge 自动处理。

