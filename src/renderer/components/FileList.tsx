// 文件列表组件
import React from 'react';
import { Card, List, Typography, Tag, Empty } from 'antd';
import { FileOutlined, FolderOutlined } from '@ant-design/icons';
import { formatFileSize } from '../utils/fileUtils';
import type { ArchiveEntry } from '../types';

const { Text } = Typography;

interface FileListProps {
  entries: ArchiveEntry[];
  title?: string;
  emptyDescription?: string;
}

const FileList: React.FC<FileListProps> = ({ 
  entries, 
  title = '文件列表',
  emptyDescription 
}) => {
  if (entries.length === 0) {
    return emptyDescription ? <Empty description={emptyDescription} /> : null;
  }

  return (
    <Card className="file-list-card" title={title} bordered={false}>
      <List
        className="file-list"
        size="small"
        dataSource={entries}
        renderItem={(item) => (
          <List.Item className="file-item">
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text ellipsis style={{ flex: 1 }}>
                {item.fileName.endsWith('/') ? (
                  <FolderOutlined style={{ marginRight: 8 }} />
                ) : (
                  <FileOutlined style={{ marginRight: 8 }} />
                )}
                {item.fileName}
              </Text>
              <Tag color="default">{formatFileSize(item.uncompressedSize)}</Tag>
            </div>
          </List.Item>
        )}
      />
    </Card>
  );
};

export default FileList;

