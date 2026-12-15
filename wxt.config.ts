import { resolve } from 'node:path';
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/auto-icons'],
  autoIcons: {
    baseIconPath: resolve('public/icon.svg'),
  },
  manifest: {
    name: '简享',
    description: '在 B 站、知乎、微博快速复制规范化分享链接',
    minimum_chrome_version: '109',
    permissions: ['contextMenus', 'clipboardWrite', 'storage'],
  },
});