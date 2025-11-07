import { app, BrowserWindow } from 'electron';
import path from 'path';
import fs from 'fs';
import http from 'http';
import './ipc/handlers';

// 处理应用窗口
let mainWindow: BrowserWindow | null = null;

const createWindow = (): void => {
  // 创建浏览器窗口
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  
  // 预加载脚本路径
  // 主进程在 .vite/build/main/，预加载脚本在 .vite/build/preload/，它们是同级目录
  const preloadPath = path.join(__dirname, '../preload/preload.js');
  
  // 检查预加载脚本是否存在
  if (!fs.existsSync(preloadPath)) {
    console.error('预加载脚本不存在:', preloadPath);
    console.error('当前 __dirname:', __dirname);
  } else {
    console.log('预加载脚本路径:', preloadPath);
  }
  
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
      // 设置 CSP 以消除安全警告
      webSecurity: true,
    },
  });

  // 设置 CSP 头
  mainWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob: http://localhost:* ws://localhost:*; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';"
        ],
      },
    });
  });

  // 加载应用
  if (isDev) {
    // 开发模式：从 Vite 开发服务器加载
    const rendererUrl = 
      process.env['ELECTRON_RENDERER_URL_main_window'] || 
      process.env['ELECTRON_RENDERER_URL'] || 
      'http://localhost:5173';
    
    console.log('加载渲染进程 URL:', rendererUrl);
    
    // 等待 Vite 服务器就绪后再加载
    const waitForServer = (url: string, retries = 20): void => {
      const urlObj = new URL(url);
      let currentRetries = retries;
      
      const checkServer = () => {
        const req = http.request({
          hostname: urlObj.hostname,
          port: urlObj.port || 5173,
          path: '/',
          method: 'GET',
          timeout: 1000,
        }, (res) => {
          console.log('Vite 服务器已就绪，开始加载渲染进程');
          mainWindow?.loadURL(url).catch((err) => {
            console.error('加载渲染进程失败:', err);
          });
          
          // 开发模式下自动打开开发者工具
          mainWindow?.webContents.once('did-finish-load', () => {
            mainWindow?.webContents.openDevTools();
          });
        });
        
        req.on('error', (err) => {
          currentRetries--;
          if (currentRetries > 0) {
            console.log(`等待 Vite 服务器启动... (剩余重试次数: ${currentRetries})`);
            setTimeout(checkServer, 1000);
          } else {
            console.error('Vite 服务器启动超时，尝试直接加载');
            mainWindow?.loadURL(url).catch((err) => {
              console.error('加载渲染进程失败:', err);
            });
          }
        });
        
        req.on('timeout', () => {
          req.destroy();
          currentRetries--;
          if (currentRetries > 0) {
            console.log(`等待 Vite 服务器启动... (剩余重试次数: ${currentRetries})`);
            setTimeout(checkServer, 1000);
          } else {
            console.error('Vite 服务器启动超时，尝试直接加载');
            mainWindow?.loadURL(url).catch((err) => {
              console.error('加载渲染进程失败:', err);
            });
          }
        });
        
        req.end();
      };
      
      checkServer();
    };
    
    waitForServer(rendererUrl);
  } else {
    // 生产模式：从构建文件加载
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

// 当 Electron 完成初始化并准备创建浏览器窗口时调用此方法
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // 在 macOS 上，当单击 dock 图标并且没有其他窗口打开时，
    // 通常在应用程序中重新创建一个窗口。
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// 当所有窗口都关闭时退出应用
app.on('window-all-closed', () => {
  // 在 macOS 上，除非用户用 Cmd + Q 确定地退出，
  // 否则绝大部分应用程序及其菜单栏会保持激活。
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

