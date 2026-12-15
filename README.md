# 简享（share-helper）

一个自用的 Chrome 扩展：在 B 站、知乎、微博页面右键，一键把“标题/内容 + 规范化链接”复制到剪贴板。

兼容 **Chrome 109+**（可覆盖仍在使用 Win7 的旧版 Chrome 环境），基于 **Manifest V3** 与 [WXT](https://wxt.dev/) 开发。

## 功能一览

| 平台界面 | 触发位置 | 复制格式 |
|---|---|---|
| B 站视频 / 稍后再看 | 页面空白处右键 → “B站分享” | `视频标题\nhttps://www.bilibili.com/video/{BV号}/` |
| 知乎回答 | 回答正文任意处右键 → “知乎分享” | `问题标题 - 答主ID的回答\n回答链接` |
| 知乎文章 | 文章正文任意处右键 → “知乎分享” | `文章标题 - 作者名的文章\n文章链接` |
| 微博（首页 / 分组 / 搜索 / 转发） | 微博正文任意处右键 → “微博分享” | `正文（超长截断）\n微博链接` |

**其他细节：**

- 知乎支持问题页、搜索结果页、个人主页（回答与文章）、专栏文章页。
- 微博正文超过设定字数时自动截断并追加 `…`；字数可在点击扩展图标弹出的面板里调整，范围 5–100，默认 35。
- B 站标题会自动清理“_哔哩哔哩_bilibili”“-用户名-稍后再看-哔哩哔哩视频”等页面后缀。
- 所有链接都会丢弃查询参数，只保留规范化形式。
- 每次操作后页面底部会出现 Toast 提示，成功/失败一目了然。

## 安装（加载解压目录）

1. 下载或克隆本仓库到本地。
2. 在项目目录执行：

   ```bash
   npm install
   npm run build
   ```

3. 打开 Chrome，地址栏输入 `chrome://extensions/`，打开右上角 **开发者模式**。
4. 点击 **加载已解压的扩展程序**，选择项目下的 `.output/chrome-mv3/` 目录。
5. 完成。扩展图标会出现在浏览器右上角。

> 修改代码后，重新 `npm run build`，然后在 `chrome://extensions/` 里点扩展卡片上的刷新按钮，并刷新已打开的 B 站/知乎/微博页面即可生效。

## 开发

```bash
npm install        # 安装依赖
npm run build      # 构建到 .output/chrome-mv3/
npm run zip        # 打包为 zip 备份
```

> 本项目未使用 `npm run dev` 的自动浏览器启动，因为该模式要求 Chromium ≥ 126，与 Chrome 109 的目标环境不兼容。开发时请用 `npm run build` + 手动加载解压目录。

### 目录结构

```text
entrypoints/
  background.ts      # 创建右键菜单、转发消息
  content.ts         # 页面内调度：监听右键、分发到各平台、复制与 Toast
  popup/             # 点击扩展图标弹出的设置面板（微博截断字数）
utils/
  bilibili.ts        # B 站标题清理与分享文本
  zhihu.ts           # 知乎回答/文章提取
  weibo.ts           # 微博正文提取与链接规范化
  clipboard.ts       # 剪贴板写入（含 Chrome 109 降级方案）
  ui.ts              # Toast 提示
public/
  icon.svg           # 扩展图标（auto-icons 自动生成多尺寸）
```

### 兼容性说明

- 目标运行环境：**Chrome 109+ / Manifest V3**。
- Service Worker 会在空闲约 30 秒后休眠，`contextMenus.create` 已通过回调忽略重复 id 错误。
- 剪贴板写入由 Content Script 执行，并保留 `document.execCommand('copy')` 作为降级方案，不依赖 Chrome 157 才向 Service Worker 开放的新能力。
- 未使用任何 Chrome 109 之后新增的 API。

## 已知限制

- 微博转发卡片中，取的是**右键所在的那段文字**（即转发者评论）；若想分享被转发原文，请在原文区域右键。
- 微博长文未展开时，只能取到首屏已渲染的文字。
- 知乎若遇到页面结构改版导致定位失败，底部会弹出红色 Toast 提示，可在 `utils/zhihu.ts` 中调整对应选择器。

## 许可

本项目采用 [MIT License](LICENSE) 协议。
