# 打包问题解决方案

## 已解决的问题

### 网络超时错误
**问题**：`connect ETIMEDOUT 20.205.243.166:443`

**解决方案**：已在 `.npmrc` 文件中配置了 Electron 国内镜像源：
```
electron_mirror=https://npmmirror.com/mirrors/electron/
electron_builder_binaries_mirror=https://npmmirror.com/mirrors/electron-builder-binaries/
```

## 打包结果

应用已成功打包：
- **应用位置**：`out/ElectropZip-darwin-x64/ElectropZip.app`
- **应用大小**：约 233MB

## 如果 DMG 文件未生成

如果 `npm run make` 完成后没有生成 DMG 文件，可以：

### 方法一：重新运行打包命令
```bash
npm run make
```

### 方法二：手动创建 DMG（如果 make 失败）
```bash
# 先确保应用已打包
npm run package

# 然后使用 hdiutil 手动创建 DMG
hdiutil create -volname "ElectropZip" -srcfolder "out/ElectropZip-darwin-x64/ElectropZip.app" -ov -format UDZO "out/ElectropZip-1.0.0.dmg"
```

### 方法三：检查 forge.config.ts 配置
确保 DMG maker 配置正确，特别是 `contents` 数组中的坐标。

## 测试应用

```bash
# 直接运行打包后的应用
open out/ElectropZip-darwin-x64/ElectropZip.app
```

## 分发应用

### 方式一：分发 .app 文件
1. 压缩 `ElectropZip.app` 为 ZIP
2. 用户下载后解压，拖拽到 Applications 文件夹

### 方式二：分发 DMG 文件（推荐）
1. 分发 DMG 文件
2. 用户双击 DMG，将应用拖拽到 Applications 文件夹

## 其他网络问题

如果仍然遇到网络问题，可以：

1. **使用代理**：
```bash
export HTTP_PROXY=http://your-proxy:port
export HTTPS_PROXY=http://your-proxy:port
npm run make
```

2. **使用环境变量**：
```bash
export ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
export ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
npm run make
```

3. **手动下载 Electron**：
```bash
# 设置缓存目录
export ELECTRON_CACHE=~/.electron
# 手动下载对应版本的 Electron
npm install electron@28.0.0 --save-dev
```

