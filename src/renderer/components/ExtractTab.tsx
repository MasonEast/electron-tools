// 解压标签页组件
import React, { useState, useEffect } from 'react';
import { Card, Button, Space, Tag, message } from 'antd';
import {
  FolderOpenOutlined,
  FileZipOutlined,
  DownloadOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import DropZone from './DropZone';
import FileStats from './FileStats';
import FileList from './FileList';
import ProgressCard from './ProgressCard';
import type { ArchiveEntry } from '../types';

interface ExtractTabProps {
  isDragging: boolean;
  fileData?: { filePath: string; entries: ArchiveEntry[] } | null;
  onFileDataChange?: (data: { filePath: string; entries: ArchiveEntry[] } | null) => void;
  onBack?: () => void;
}

const ExtractTab: React.FC<ExtractTabProps> = ({ isDragging, fileData, onFileDataChange, onBack }) => {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [archiveEntries, setArchiveEntries] = useState<ArchiveEntry[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState<string>('');
  const [totalSize, setTotalSize] = useState(0);
  const [processedSize, setProcessedSize] = useState(0);

  // 监听外部文件数据变化（来自拖拽）
  useEffect(() => {
    if (fileData) {
      setSelectedFile(fileData.filePath);
      setArchiveEntries(fileData.entries);
      // 清除外部数据，避免重复处理
      if (onFileDataChange) {
        onFileDataChange(null);
      }
    }
  }, [fileData, onFileDataChange]);

  // 选择压缩文件
  const handleSelectFile = async () => {
    try {
      const filePath = await window.electronAPI.openFile();
      if (filePath) {
        setSelectedFile(filePath);
        try {
          const entries = await window.electronAPI.readZipArchive(filePath);
          setArchiveEntries(entries as ArchiveEntry[]);
          message.success('文件加载成功');
        } catch (error) {
          message.error('读取压缩文件失败');
          console.error(error);
        }
      }
    } catch (error) {
      message.error('选择文件失败');
      console.error(error);
    }
  };

  // 解压文件
  const handleExtract = async () => {
    if (!selectedFile) {
      message.warning('请先选择压缩文件');
      return;
    }

    try {
      const destPath = await window.electronAPI.openDirectory();
      if (!destPath) {
        return;
      }

      setExtracting(true);
      setProgress(0);
      setCurrentFile('');

      // 计算总大小
      const total = archiveEntries.reduce((sum, entry) => sum + entry.uncompressedSize, 0);
      setTotalSize(total);
      setProcessedSize(0);

      // 监听进度更新
      window.electronAPI.onExtractProgress((data) => {
        setCurrentFile(data.fileName);
        if (data.fileName) {
          const entry = archiveEntries.find(e => e.fileName === data.fileName);
          if (entry && total > 0) {
            setProcessedSize(prev => {
              const newSize = prev + entry.uncompressedSize;
              const percent = Math.min((newSize / total) * 100, 99);
              setProgress(percent);
              return newSize;
            });
          }
        }
      });

      await window.electronAPI.extractZip(selectedFile, destPath);

      setProgress(100);
      message.success('解压完成！');
      setExtracting(false);
      window.electronAPI.removeExtractProgressListener();
    } catch (error) {
      message.error('解压失败：' + (error as Error).message);
      setExtracting(false);
      window.electronAPI.removeExtractProgressListener();
    }
  };

  return (
    <div>
      {onBack && (
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={onBack}
          style={{ marginBottom: 16, color: '#6B7280' }}
        >
          返回
        </Button>
      )}
      <Card className="feature-card" bordered={false}>
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          {/* 文件选择区域 */}
          <div className="action-section">
            <Button
              type="primary"
              icon={<FolderOpenOutlined />}
              onClick={handleSelectFile}
              disabled={extracting}
              size="large"
              className="action-button"
            >
              选择压缩文件
            </Button>
            {selectedFile && (
              <div className="selected-file-info">
                <Tag color="blue" icon={<FileZipOutlined />}>
                  {selectedFile.split(/[/\\]/).pop()}
                </Tag>
              </div>
            )}
          </div>

        {/* 拖拽区域 */}
        <DropZone isDragging={isDragging} />

        {/* 文件信息统计 */}
        {archiveEntries.length > 0 && (
          <FileStats entries={archiveEntries} totalSize={totalSize} />
        )}

        {/* 文件列表 */}
        <FileList
          entries={archiveEntries}
          emptyDescription={selectedFile ? '无法读取文件内容' : undefined}
        />

        {/* 解压按钮 */}
        {selectedFile && !extracting && (
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleExtract}
            size="large"
            block
            className="extract-button"
          >
            开始解压
          </Button>
        )}

        {/* 进度显示 */}
        {extracting && (
          <ProgressCard
            percent={progress}
            currentFile={currentFile}
            processedSize={processedSize}
            totalSize={totalSize}
          />
        )}
      </Space>
    </Card>
    </div>
  );
};

export default ExtractTab;

