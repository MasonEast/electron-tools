// 主应用组件
import React, { useRef, useState } from 'react';
import { Input } from 'antd';
import { SearchOutlined, FireOutlined, DownloadOutlined, FileZipOutlined } from '@ant-design/icons';
import Header from './components/Header';
import ExtractTab from './components/ExtractTab';
import CompressTab from './components/CompressTab';
import { useDragAndDrop } from './hooks/useDragAndDrop';
import type { ArchiveEntry } from './types';
import './App.css';

const { Search } = Input;

function App() {
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const [extractFileData, setExtractFileData] = useState<{ filePath: string; entries: ArchiveEntry[] } | null>(null);
  const [activeTool, setActiveTool] = useState<'extract' | 'compress' | null>(null);
  
  // 处理文件加载（用于拖拽）
  const handleFileLoad = (filePath: string, entries: ArchiveEntry[]) => {
    setExtractFileData({ filePath, entries });
    setActiveTool('extract');
  };

  const isDragging = useDragAndDrop({
    onFileLoad: handleFileLoad,
    containerRef: dropZoneRef,
  });

  const tools = [
    {
      key: 'extract',
      icon: <DownloadOutlined />,
      title: '解压文件',
      desc: '快速解压 ZIP、RAR、7Z 等格式',
      hot: true,
    },
    {
      key: 'compress',
      icon: <FileZipOutlined />,
      title: '压缩文件',
      desc: '将文件压缩为 ZIP 格式',
      hot: false,
    },
  ];

  return (
    <div className={`app-container ${isDragging ? 'dragging' : ''}`} ref={dropZoneRef}>
      <Header />

      <div className="app-content">
        {/* 搜索栏 */}
        <div style={{ marginBottom: 32 }}>
          <Search
            placeholder="搜索工具 (Ctrl+F)"
            size="large"
            prefix={<SearchOutlined style={{ color: '#9CA3AF' }} />}
            style={{
              maxWidth: 600,
              margin: '0 auto',
            }}
            onSearch={(value) => {
              if (value.toLowerCase().includes('解压') || value.toLowerCase().includes('extract')) {
                setActiveTool('extract');
              } else if (value.toLowerCase().includes('压缩') || value.toLowerCase().includes('compress')) {
                setActiveTool('compress');
              }
            }}
          />
        </div>

        {activeTool ? (
          // 显示选中的工具
          <div>
            {activeTool === 'extract' && (
              <ExtractTab 
                isDragging={isDragging} 
                fileData={extractFileData}
                onFileDataChange={setExtractFileData}
                onBack={() => setActiveTool(null)}
              />
            )}
            {activeTool === 'compress' && (
              <CompressTab onBack={() => setActiveTool(null)} />
            )}
          </div>
        ) : (
          // 显示工具网格
          <>
            {/* 热门工具 */}
            <div>
              <div className="section-label">
                <FireOutlined className="section-label-icon" />
                热门
              </div>
              <div className="tools-grid">
                {tools.map((tool) => (
                  <div
                    key={tool.key}
                    className="tool-card"
                    onClick={() => setActiveTool(tool.key as 'extract' | 'compress')}
                  >
                    {tool.hot && <div className="tool-card-hot" />}
                    <div className="tool-card-icon">{tool.icon}</div>
                    <div className="tool-card-title">{tool.title}</div>
                    <div className="tool-card-desc">{tool.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
