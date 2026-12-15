export default defineBackground(() => {
  // ① 创建 B 站菜单（保持原样）
  browser.contextMenus.create(
    {
      id: 'bilibili-share',
      title: 'B站分享',
      contexts: ['page'],
      documentUrlPatterns: [
        '*://*.bilibili.com/video/*',
        '*://*.bilibili.com/list/watchlater*',
      ],
    },
    () => {
      if (browser.runtime.lastError) { /* 静默忽略 */ }
    }
  );

  // ② 创建知乎菜单：contexts 用 'selection'，表示选中文本后右键才出现
  browser.contextMenus.create(
    {
      id: 'zhihu-share',
      title: '知乎分享', // 统一菜单名称
      contexts: ['all'],
      documentUrlPatterns: [
        '*://*.zhihu.com/question/*',
        '*://*.zhihu.com/search*',        // 搜索结果页
        '*://*.zhihu.com/people/*',       // 个人主页（含文章列表）
        '*://zhuanlan.zhihu.com/p/*',     // 专栏文章详情页
      ],
    },
    () => {
      if (browser.runtime.lastError) { /* 静默忽略 */ }
    }
  );

    // ③ 创建微博菜单
  browser.contextMenus.create(
    {
      id: 'weibo-share',
      title: '微博分享',
      contexts: ['all'],
      documentUrlPatterns: [
        '*://weibo.com/*',
        '*://*.weibo.com/*',
        '*://s.weibo.com/*',
      ],
    },
    () => {
      if (browser.runtime.lastError) { /* 静默忽略 */ }
    }
  );

  // ③ 统一监听菜单点击
  browser.contextMenus.onClicked.addListener(async (info, tab) => {
    if (!tab?.id || !tab.url) return;

    // —— B 站逻辑 ——
    if (info.menuItemId === 'bilibili-share') {
      let bvId: string | null = null;
      const videoMatch = tab.url.match(/\/video\/(BV\w+)/);
      if (videoMatch) bvId = videoMatch[1] ?? null;
      else {
        const watchlaterMatch = tab.url.match(/[?&]bvid=(BV\w+)/);
        if (watchlaterMatch) bvId = watchlaterMatch[1] ?? null;
      }
      if (!bvId) return;

      const normalizedUrl = `https://www.bilibili.com/video/${bvId}/`;
      try {
        await browser.tabs.sendMessage(tab.id, {
          type: 'COPY_BILIBILI_SHARE',
          url: normalizedUrl,
          bvid: bvId,
        });
      } catch (e) {
        console.warn('B站消息发送失败，请刷新页面重试。', e);
      }
      return;
    }

    // —— 知乎逻辑 ——
    if (info.menuItemId === 'zhihu-share') {
      // 把鼠标坐标和选中的文本传给 Content Script，
      // 由它负责在页面上下文中定位具体的回答容器并提取信息
      try {
        await browser.tabs.sendMessage(tab.id, {
          type: 'COPY_ZHIHU_SHARE',
          // frameId 用于确保消息发送到正确的 frame（知乎通常无 iframe，但保留以防万一）
          frameId: info.frameId,
        });
      } catch (e) {
        console.warn('知乎消息发送失败，请刷新页面重试。', e);
      }
    }

        // —— 微博逻辑 ——
    if (info.menuItemId === 'weibo-share') {
      try {
        await browser.tabs.sendMessage(tab.id, {
          type: 'COPY_WEIBO_SHARE',
        });
      } catch (e) {
        console.warn('微博消息发送失败，请刷新页面重试。', e);
      }
      return;
    }
  });
});