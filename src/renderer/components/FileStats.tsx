// 文件统计组件
import React from 'react';
import { Statistic, Row, Col } from 'antd';
import { FileOutlined, FolderOutlined } from '@ant-design/icons';
import { formatFileSize } from '../utils/fileUtils';
import type { ArchiveEntry } from '../types';

interface FileStatsProps {
  entries: ArchiveEntry[];
  totalSize: number;
}

const FileStats: React.FC<FileStatsProps> = ({ entries, totalSize }) => {
  const calculatedTotalSize = totalSize || entries.reduce((sum, e) => sum + e.uncompressedSize, 0);
  const compressedSize = entries.reduce((sum, e) => sum + e.compressedSize, 0);
  const compressionRatio = calculatedTotalSize > 0 
    ? Math.round((compressedSize / calculatedTotalSize) * 100) 
    : 0;

  return (
    <div className="info-section">
      <Row gutter={16}>
        <Col span={8}>
          <Statistic
            title="文件数量"
            value={entries.length}
            prefix={<FileOutlined />}
          />
        </Col>
        <Col span={8}>
          <Statistic
            title="总大小"
            value={formatFileSize(calculatedTotalSize)}
            prefix={<FolderOutlined />}
          />
        </Col>
        <Col span={8}>
          <Statistic
            title="压缩率"
            value={compressionRatio}
            suffix="%"
          />
        </Col>
      </Row>
    </div>
  );
};

export default FileStats;

