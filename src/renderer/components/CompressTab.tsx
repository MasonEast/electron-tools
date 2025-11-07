// 压缩标签页组件
import React, { useState } from 'react';
import { Card, Button, Space, Tag, List, Empty, message } from 'antd';
import {
  FileAddOutlined,
  FileZipOutlined,
  FileOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import FileList from './FileList';
import ProgressCard from './ProgressCard';

interface CompressTabProps {
  onBack?: () => void;
}

const CompressTab: React.FC<CompressTabProps> = ({ onBack }) => {
  const [filesToCompress, setFilesToCompress] = useState<string[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState<string>('');

  // 选择要压缩的文件
  const handleSelectFilesToCompress = async () => {
    try {
      const files = await window.electronAPI.openFiles();
      if (files && files.length > 0) {
        setFilesToCompress(files);
        message.success(`已选择 ${files.length} 个文件`);
      }
    } catch (error) {
      message.error('选择文件失败');
      console.error(error);
    }
  };

  // 压缩文件
  const handleCompress = async () => {
    if (filesToCompress.length === 0) {
      message.warning('请先选择要压缩的文件');
      return;
    }

    try {
      const destPath = await window.electronAPI.openDirectory();
      if (!destPath) {
        return;
      }

      setCompressing(true);
      setProgress(0);

      // 监听压缩进度
      window.electronAPI.onCompressProgress((data) => {
        const percent = data.total > 0 ? (data.processed / data.total) * 100 : 0;
        setProgress(percent);
        setCurrentFile(data.fileName);
      });

      const zipFileName = `archive_${Date.now()}.zip`;
      await window.electronAPI.compressZip(filesToCompress, destPath, zipFileName);

      setProgress(100);
      message.success('压缩完成！');
      setCompressing(false);
      setFilesToCompress([]);
      window.electronAPI.removeCompressProgressListener();
    } catch (error) {
      message.error('压缩失败：' + (error as Error).message);
      setCompressing(false);
      window.electronAPI.removeCompressProgressListener();
    }
  };

  // 转换文件列表格式用于显示
  const fileListEntries = filesToCompress.map((filePath) => ({
    fileName: filePath.split(/[/\\]/).pop() || filePath,
    uncompressedSize: 0,
    compressedSize: 0,
  }));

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
              icon={<FileAddOutlined />}
              onClick={handleSelectFilesToCompress}
              disabled={compressing}
              size="large"
              className="action-button"
            >
              选择要压缩的文件
            </Button>
            {filesToCompress.length > 0 && (
              <div className="selected-file-info">
                <Tag color="green" icon={<FileOutlined />}>
                  已选择 {filesToCompress.length} 个文件
                </Tag>
              </div>
            )}
          </div>

        {/* 文件列表 */}
        {filesToCompress.length > 0 ? (
          <Card className="file-list-card" title="待压缩文件" bordered={false}>
            <List
              className="file-list"
              size="small"
              dataSource={filesToCompress}
              renderItem={(item) => (
                <List.Item className="file-item">
                  <span>
                    <FileOutlined style={{ marginRight: 8 }} />
                    {item.split(/[/\\]/).pop()}
                  </span>
                </List.Item>
              )}
            />
          </Card>
        ) : (
          <Empty
            description="请选择要压缩的文件或文件夹"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}

        {/* 压缩按钮 */}
        {filesToCompress.length > 0 && !compressing && (
          <Button
            type="primary"
            icon={<FileZipOutlined />}
            onClick={handleCompress}
            size="large"
            block
            className="compress-button"
          >
            开始压缩
          </Button>
        )}

        {/* 压缩进度 */}
        {compressing && (
          <ProgressCard percent={progress} currentFile={currentFile} />
        )}
      </Space>
    </Card>
    </div>
  );
};

export default CompressTab;

