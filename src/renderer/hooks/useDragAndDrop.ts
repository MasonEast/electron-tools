// 拖拽处理 Hook
import { useState, useEffect, RefObject } from 'react';
import { message } from 'antd';
import type { ArchiveEntry } from '../types';

interface UseDragAndDropOptions {
  onFileLoad: (filePath: string, entries: ArchiveEntry[]) => void;
  containerRef: RefObject<HTMLDivElement>;
}

export const useDragAndDrop = ({ onFileLoad, containerRef }: UseDragAndDropOptions) => {
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
    };

    const handleDrop = async (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length === 0) return;

      const file = files[0];
      const filePath = (file as any).path;

      if (filePath) {
        // 检查是否是压缩文件
        const ext = filePath.split('.').pop()?.toLowerCase();
        if (ext === 'zip' || ext === 'rar' || ext === '7z' || ext === 'tar' || ext === 'gz') {
          try {
            const entries = await window.electronAPI.readZipArchive(filePath);
            onFileLoad(filePath, entries as ArchiveEntry[]);
            message.success('文件加载成功');
          } catch (error) {
            message.error('读取压缩文件失败');
            console.error(error);
          }
        } else {
          message.info('请拖拽压缩文件（ZIP、RAR、7Z 等）');
        }
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('dragover', handleDragOver);
      container.addEventListener('dragleave', handleDragLeave);
      container.addEventListener('drop', handleDrop);
    }

    return () => {
      if (container) {
        container.removeEventListener('dragover', handleDragOver);
        container.removeEventListener('dragleave', handleDragLeave);
        container.removeEventListener('drop', handleDrop);
      }
    };
  }, [onFileLoad, containerRef]);

  return isDragging;
};

