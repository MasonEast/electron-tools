// 进度显示组件
import React from 'react';
import { Card, Progress, Typography } from 'antd';
import { FileOutlined } from '@ant-design/icons';
import { formatFileSize } from '../utils/fileUtils';

const { Text } = Typography;

interface ProgressCardProps {
  percent: number;
  currentFile?: string;
  processedSize?: number;
  totalSize?: number;
}

const ProgressCard: React.FC<ProgressCardProps> = ({
  percent,
  currentFile,
  processedSize,
  totalSize,
}) => {
  return (
    <Card className="progress-card" bordered={false}>
      <Progress
        percent={Math.round(percent)}
        status="active"
        strokeColor={{
          '0%': '#108ee9',
          '100%': '#87d068',
        }}
        format={(percent) => `${percent}%`}
      />
      {currentFile && (
        <div className="progress-info">
          <Text type="secondary" className="progress-file">
            <FileOutlined /> {currentFile}
          </Text>
          {totalSize && totalSize > 0 && processedSize !== undefined && (
            <Text type="secondary" className="progress-size">
              {formatFileSize(processedSize)} / {formatFileSize(totalSize)}
            </Text>
          )}
        </div>
      )}
    </Card>
  );
};

export default ProgressCard;

