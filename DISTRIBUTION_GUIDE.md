# macOS 应用分发说明

## 什么是 DMG 文件？

**DMG** (Disk Image) 是 macOS 的磁盘镜像文件格式，类似于 Windows 的 `.iso` 文件。

### DMG 文件的特点：
- 📦 **安装包格式**：macOS 上最常见的应用分发格式
- 🎯 **用户友好**：双击打开后，用户只需拖拽应用即可安装
- 🔒 **安全性**：可以包含应用签名信息
- 📱 **专业感**：这是 macOS 应用的标准分发方式

## 你打包生成了什么？

打包完成后，你得到了三个文件：

### 1. **ElectropZip.dmg** (95MB) ⭐ 推荐分发
```
out/make/ElectropZip.dmg
```
- **这是什么**：macOS 安装镜像文件
- **用户如何使用**：
  1. 用户下载 DMG 文件
  2. 双击打开 DMG（会弹出一个窗口）
  3. 窗口里显示你的应用和一个 Applications 文件夹的快捷方式
  4. 用户将应用拖拽到 Applications 文件夹
  5. 完成安装！

### 2. **ElectropZip-darwin-x64-1.0.0.zip** (94MB)
```
out/make/zip/darwin/x64/ElectropZip-darwin-x64-1.0.0.zip
```
- **这是什么**：压缩的应用包
- **用户如何使用**：
  1. 用户下载 ZIP 文件
  2. 解压 ZIP 文件
  3. 得到 `.app` 文件
  4. 手动拖拽到 Applications 文件夹

### 3. **ElectropZip.app** (233MB)
```
out/ElectropZip-darwin-x64/ElectropZip.app
```
- **这是什么**：可以直接运行的应用文件
- **用途**：开发测试，或直接分发给熟悉 macOS 的用户

## 为什么推荐分发 DMG？

### DMG 的优势：
✅ **安装体验好**：用户双击 → 拖拽 → 完成，简单直观  
✅ **专业标准**：macOS 应用的标准分发格式  
✅ **用户熟悉**：大多数 macOS 用户都知道如何使用 DMG  
✅ **包含说明**：可以在 DMG 窗口中添加安装说明或背景图  

### ZIP 的劣势：
❌ **步骤多**：需要解压、找到应用、再拖拽  
❌ **不够专业**：看起来像开发版本，不够正式  
❌ **用户困惑**：不熟悉 macOS 的用户可能不知道如何使用  

## 如何分发应用？

### 方式一：直接分享文件（小范围）
1. 将 `ElectropZip.dmg` 文件上传到：
   - 网盘（百度网盘、iCloud、Google Drive 等）
   - 文件传输工具（WeTransfer、SendAnywhere 等）
   - 自己的服务器
2. 分享下载链接给用户

### 方式二：创建下载页面（正式发布）
1. 在网站上创建下载页面
2. 提供 DMG 文件下载链接
3. 可以添加：
   - 应用介绍
   - 系统要求
   - 安装说明
   - 截图展示

### 方式三：应用商店（最正式）
- **Mac App Store**：需要 Apple 开发者账号（$99/年），需要代码签名和审核
- **第三方商店**：如 Setapp、MacUpdate 等

## 用户安装流程（DMG 方式）

```
用户下载 ElectropZip.dmg
    ↓
双击 DMG 文件
    ↓
macOS 挂载 DMG（弹出一个窗口）
    ↓
窗口显示：
  - ElectropZip.app（你的应用）
  - Applications 文件夹（快捷方式）
    ↓
用户将 ElectropZip.app 拖拽到 Applications 文件夹
    ↓
安装完成！
    ↓
用户可以从 Launchpad 或 Applications 文件夹启动应用
```

## 实际示例

假设你要分享给朋友：

1. **找到文件**：
   ```bash
   # 文件位置
   /Users/mac/Desktop/study/electrop-zip/out/make/ElectropZip.dmg
   ```

2. **分享方式**：
   - 通过微信/QQ 发送文件（如果文件不大）
   - 上传到网盘，分享链接
   - 发送邮件附件

3. **告诉用户**：
   > "下载 ElectropZip.dmg 文件后，双击打开，然后将应用拖拽到 Applications 文件夹即可安装。"

## 总结

- **DMG 文件** = macOS 的安装包，用户双击后拖拽安装
- **分发** = 把应用文件分享给其他人使用
- **推荐 DMG** = 因为这是 macOS 的标准方式，用户体验最好

你现在可以：
1. 找到 `out/make/ElectropZip.dmg` 文件
2. 分享给需要的人
3. 告诉他们双击 DMG 文件，拖拽安装即可

