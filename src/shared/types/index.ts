// 共享类型定义

export interface ArchiveEntry {
  fileName: string;
  uncompressedSize: number;
  compressedSize: number;
}

export interface ExtractOptions {
  filePath: string;
  destPath: string;
  files?: string[]; // 可选：指定要解压的文件列表
}

export interface CompressOptions {
  files: string[];
  destPath: string;
  format: 'zip' | 'tar' | 'gz';
  level?: number; // 压缩级别
  password?: string; // ZIP 密码保护
}

export interface ExtractProgress {
  fileName: string;
  completed: boolean;
  total?: number;
  current?: number;
}

