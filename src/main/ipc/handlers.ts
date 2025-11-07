import { ipcMain, dialog } from 'electron';
import * as yauzl from 'yauzl';
// @ts-ignore - yazl 没有类型定义
import * as yazl from 'yazl';
import * as fs from 'fs';
import * as path from 'path';

// 选择文件对话框
ipcMain.handle('dialog:openFile', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [
      { name: '压缩文件', extensions: ['zip', 'rar', '7z', 'tar', 'gz'] },
      { name: '所有文件', extensions: ['*'] },
    ],
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// 选择文件夹对话框
ipcMain.handle('dialog:openDirectory', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory'],
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// 解压 ZIP 文件
ipcMain.handle('extract:zip', async (event, filePath: string, destPath: string) => {
  return new Promise((resolve, reject) => {
    yauzl.open(filePath, { lazyEntries: true }, (err, zipfile) => {
      if (err) return reject(err);

      if (!zipfile) {
        return reject(new Error('无法打开 ZIP 文件'));
      }

      zipfile.readEntry();
      zipfile.on('entry', (entry) => {
        const fullPath = path.join(destPath, entry.fileName);

        // 确保目录存在
        const dir = path.dirname(fullPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }

        if (/\/$/.test(entry.fileName)) {
          // 目录
          if (!fs.existsSync(fullPath)) {
            fs.mkdirSync(fullPath, { recursive: true });
          }
          zipfile.readEntry();
        } else {
          // 文件
          zipfile.openReadStream(entry, (err, readStream) => {
            if (err) {
              zipfile.readEntry();
              return;
            }
            const writeStream = fs.createWriteStream(fullPath);
            readStream.pipe(writeStream);
            writeStream.on('close', () => {
              // 发送进度更新
              event.sender.send('extract:progress', {
                fileName: entry.fileName,
                completed: true,
              });
              zipfile.readEntry();
            });
            writeStream.on('error', (error) => {
              console.error('写入文件错误:', error);
              zipfile.readEntry();
            });
          });
        }
      });

      zipfile.on('end', () => {
        resolve(true);
      });

      zipfile.on('error', (error) => {
        reject(error);
      });
    });
  });
});

// 读取 ZIP 文件内容
ipcMain.handle('archive:readZip', async (event, filePath: string) => {
  return new Promise((resolve, reject) => {
    yauzl.open(filePath, { lazyEntries: true }, (err, zipfile) => {
      if (err) return reject(err);

      if (!zipfile) {
        return reject(new Error('无法打开 ZIP 文件'));
      }

      const entries: Array<{ fileName: string; uncompressedSize: number; compressedSize: number }> = [];

      zipfile.readEntry();
      zipfile.on('entry', (entry) => {
        entries.push({
          fileName: entry.fileName,
          uncompressedSize: entry.uncompressedSize,
          compressedSize: entry.compressedSize,
        });
        zipfile.readEntry();
      });

      zipfile.on('end', () => {
        resolve(entries);
      });

      zipfile.on('error', (error) => {
        reject(error);
      });
    });
  });
});

// 选择多个文件
ipcMain.handle('dialog:openFiles', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: '所有文件', extensions: ['*'] },
    ],
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths;
  }
  return [];
});

// 压缩文件为 ZIP
ipcMain.handle('compress:zip', async (event, files: string[], destPath: string, zipFileName: string = 'archive.zip') => {
  return new Promise((resolve, reject) => {
    const zipFilePath = path.join(destPath, zipFileName);
    const zipfile = new yazl.ZipFile();

    let totalFiles = 0;
    let processedFiles = 0;

    // 递归添加文件或目录
    const addFileOrDir = (filePath: string, entryName: string): Promise<void> => {
      return new Promise((resolveFile, rejectFile) => {
        fs.stat(filePath, (err, stats) => {
          if (err) {
            rejectFile(err);
            return;
          }

          if (stats.isDirectory()) {
            // 如果是目录，递归添加目录中的所有文件
            fs.readdir(filePath, (err, items) => {
              if (err) {
                rejectFile(err);
                return;
              }

              if (items.length === 0) {
                // 空目录，添加目录条目
                zipfile.addEmptyDirectory(entryName);
                resolveFile();
                return;
              }

              const promises: Promise<void>[] = [];
              items.forEach((item) => {
                const itemPath = path.join(filePath, item);
                const itemEntryName = path.join(entryName, item);
                promises.push(addFileOrDir(itemPath, itemEntryName));
              });

              Promise.all(promises)
                .then(() => resolveFile())
                .catch(rejectFile);
            });
          } else {
            // 如果是文件，添加到 ZIP
            totalFiles++;
            zipfile.addFile(filePath, entryName);
            processedFiles++;
            
            // 发送进度更新
            event.sender.send('compress:progress', {
              fileName: entryName,
              processed: processedFiles,
              total: totalFiles,
            });
            
            resolveFile();
          }
        });
      });
    };

    // 添加所有文件
    const addAllFiles = async () => {
      for (const file of files) {
        const fileName = path.basename(file);
        await addFileOrDir(file, fileName);
      }
    };

    addAllFiles()
      .then(() => {
        zipfile.end();

        const writeStream = fs.createWriteStream(zipFilePath);
        zipfile.outputStream.pipe(writeStream);

        writeStream.on('close', () => {
          resolve(zipFilePath);
        });

        writeStream.on('error', (error) => {
          reject(error);
        });
      })
      .catch((error) => {
        reject(error);
      });
  });
});

