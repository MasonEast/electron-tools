// 头部组件
import React from 'react';
import { Typography } from 'antd';
import { FileZipOutlined, UserOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const Header: React.FC = () => {
  return (
    <div className="app-header">
      <div className="header-content">
        <div className="header-left">
          <FileZipOutlined className="header-icon" />
          <div>
            <Title level={2} className="header-title">
              Electron 解压缩工具
            </Title>
            <Text className="header-subtitle">- 工具集合</Text>
          </div>
        </div>
        <div className="header-right">
          <UserOutlined />
          <span>未登录</span>
        </div>
      </div>
    </div>
  );
};

export default Header;

