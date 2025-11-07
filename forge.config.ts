import { VitePlugin } from '@electron-forge/plugin-vite';
import type { ForgeConfig } from '@electron-forge/shared-types';

const config: ForgeConfig = {
  packagerConfig: {
    name: 'ElectropZip',
    executableName: 'electrop-zip',
    asar: true, // 启用 ASAR 打包，AutoUnpackNatives 插件需要此配置
    // macOS 特定配置
    // 如果需要代码签名，取消注释并填写以下配置
    // osxSign: {
    //   identity: 'Developer ID Application: Your Name (TEAM_ID)',
    // },
    // 如果需要公证，取消注释并填写以下配置
    // osxNotarize: {
    //   tool: 'notarytool',
    //   appleId: 'your-apple-id@example.com',
    //   appleIdPassword: 'app-specific-password',
    //   teamId: 'TEAM_ID',
    // },
    // 应用图标（可选，需要准备 .icns 文件）
    // icon: './assets/icon.icns',
  },
  rebuildConfig: {},
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {},
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin'],
      config: {},
    },
    {
      name: '@electron-forge/maker-dmg',
      config: {
        name: 'ElectropZip',
        format: 'UDZO',
        contents: [
          { 
            x: 130, 
            y: 220,
            type: 'file',
            path: 'out/ElectropZip-darwin-x64/ElectropZip.app'
          },
          { 
            x: 410, 
            y: 220, 
            type: 'link', 
            path: '/Applications' 
          },
        ],
      },
    },
    {
      name: '@electron-forge/maker-deb',
      config: {},
    },
    {
      name: '@electron-forge/maker-rpm',
      config: {},
    },
  ],
  plugins: [
    {
      name: '@electron-forge/plugin-auto-unpack-natives',
      config: {},
    },
    new VitePlugin({
      // `build` can specify multiple entry builds, which can be Main process, Preload scripts, Worker process, etc.
      // If you are familiar with Vite configuration, it will look really familiar.
      build: [
        {
          // `entry` is just an alias for `build.lib.entry` in the corresponding file of `config`.
          entry: 'src/main/main.ts',
          config: 'vite.main.config.ts',
        },
        {
          entry: 'src/preload/preload.ts',
          config: 'vite.preload.config.ts',
        },
      ],
      renderer: [
        {
          name: 'main_window',
          config: 'vite.renderer.config.ts',
        },
      ],
    }),
  ],
};

export default config;

