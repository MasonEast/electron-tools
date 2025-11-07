import { contextBridge, ipcRenderer } from 'electron';

// 暴露受保护的方法给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 对话框
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  openDirectory: () => ipcRenderer.invoke('dialog:openDirectory'),

  // 解压操作
  extractZip: (filePath: string, destPath: string) =>
    ipcRenderer.invoke('extract:zip', filePath, destPath),

  // 读取压缩文件
  readZipArchive: (filePath: string) =>
    ipcRenderer.invoke('archive:readZip', filePath),

  // 监听进度更新
  onExtractProgress: (callback: (data: { fileName: string; completed: boolean }) => void) => {
    ipcRenderer.on('extract:progress', (event, data) => callback(data));
  },

  // 移除进度监听
  removeExtractProgressListener: () => {
    ipcRenderer.removeAllListeners('extract:progress');
  },

  // 压缩操作
  compressZip: (files: string[], destPath: string, zipFileName?: string) =>
    ipcRenderer.invoke('compress:zip', files, destPath, zipFileName),

  // 选择多个文件
  openFiles: () => ipcRenderer.invoke('dialog:openFiles'),

  // 监听压缩进度
  onCompressProgress: (callback: (data: { fileName: string; processed: number; total: number }) => void) => {
    ipcRenderer.on('compress:progress', (event, data) => callback(data));
  },

  // 移除压缩进度监听
  removeCompressProgressListener: () => {
    ipcRenderer.removeAllListeners('compress:progress');
  },
});

// 类型声明
declare global {
  interface Window {
    electronAPI: {
      openFile: () => Promise<string | null>;
      openDirectory: () => Promise<string | null>;
      extractZip: (filePath: string, destPath: string) => Promise<boolean>;
      readZipArchive: (filePath: string) => Promise<Array<{
        fileName: string;
        uncompressedSize: number;
        compressedSize: number;
      }>>;
      onExtractProgress: (callback: (data: { fileName: string; completed: boolean }) => void) => void;
      removeExtractProgressListener: () => void;
      compressZip: (files: string[], destPath: string, zipFileName?: string) => Promise<string>;
      openFiles: () => Promise<string[]>;
      onCompressProgress: (callback: (data: { fileName: string; processed: number; total: number }) => void) => void;
      removeCompressProgressListener: () => void;
    };
  }
}

