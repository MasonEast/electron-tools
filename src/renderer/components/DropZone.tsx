// 拖拽区域组件
import React from 'react';
import { Typography } from 'antd';
import { InboxOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface DropZoneProps {
  isDragging: boolean;
}

const DropZone: React.FC<DropZoneProps> = ({ isDragging }) => {
  return (
    <div className={`drop-zone ${isDragging ? 'active' : ''}`}>
      <InboxOutlined className="drop-icon" />
      <Text className="drop-text">
        {isDragging ? '松开鼠标以加载文件' : '拖拽压缩文件到此处'}
      </Text>
      <Text type="secondary" className="drop-hint">
        支持 ZIP、RAR、7Z、TAR、GZ 等格式
      </Text>
    </div>
  );
};

export default DropZone;

