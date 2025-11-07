# macOS 应用打包指南

## 快速打包

### 1. 打包成 macOS 应用（.app）

```bash
npm run package
```

这会在 `out/ElectropZip-darwin-x64/` 目录下生成 `.app` 应用包。

### 2. 创建 DMG 安装文件

```bash
npm run make
```

这会在 `out/make/` 目录下生成：
- **ZIP 文件**：`ElectropZip-darwin-x64-1.0.0.zip` - 可以直接解压使用的应用
- **DMG 文件**：`ElectropZip-1.0.0.dmg` - macOS 安装镜像文件

## 打包输出位置

- **应用包**：`out/ElectropZip-darwin-x64/ElectropZip.app`
- **DMG 文件**：`out/make/ElectropZip-1.0.0.dmg`
- **ZIP 文件**：`out/make/ElectropZip-darwin-x64-1.0.0.zip`

## 分发应用

### 方式一：直接分发 .app 文件
1. 将 `ElectropZip.app` 压缩成 ZIP
2. 用户下载后解压，拖拽到 Applications 文件夹即可

### 方式二：使用 DMG 文件（推荐）
1. 分发 `ElectropZip-1.0.0.dmg` 文件
2. 用户双击 DMG 文件，会打开一个窗口
3. 用户将应用拖拽到 Applications 文件夹即可安装

## 代码签名和公证（可选）

如果需要发布到 App Store 或让用户信任你的应用，需要进行代码签名和公证：

### 1. 准备开发者证书
- 在 Apple Developer 网站申请证书
- 下载并安装到钥匙串

### 2. 配置签名信息
编辑 `forge.config.ts`，取消注释并填写：
```typescript
osxSign: {
  identity: 'Developer ID Application: Your Name (TEAM_ID)',
},
```

### 3. 配置公证信息
```typescript
osxNotarize: {
  tool: 'notarytool',
  appleId: 'your-apple-id@example.com',
  appleIdPassword: 'app-specific-password',
  teamId: 'TEAM_ID',
},
```

## 常见问题

### Q: 打包后应用无法打开？
A: 可能是 macOS 的安全限制。右键点击应用，选择"打开"，然后在弹出的对话框中选择"打开"。

### Q: 如何创建应用图标？
A: 
1. 准备 1024x1024 的 PNG 图片
2. 使用工具转换为 .icns 格式（可以使用在线工具或 `iconutil` 命令）
3. 将图标文件放到 `assets/icon.icns`
4. 在 `forge.config.ts` 中取消注释 `icon` 配置

### Q: 如何减小应用体积？
A:
- 确保 `asar: true`（已启用）
- 检查 `node_modules` 中是否有不必要的依赖
- 使用 `npm prune` 清理未使用的包

## 测试打包结果

打包完成后，可以测试应用：

```bash
# 直接运行打包后的应用
open out/ElectropZip-darwin-x64/ElectropZip.app
```

或者双击 DMG 文件，安装后测试。

