/**
 * B 站分享：
 * 1) 优先按 bvid 在 DOM 中定位视频卡片，直接读卡片标题
 * 2) 取不到再回退到清理 document.title
 */
export async function handleBilibiliShare(
  url: string,
  bvid?: string
): Promise<string | null> {
  let title = bvid ? getTitleFromVideoCard(bvid) : '';

  if (!title) {
    title = cleanBilibiliTitle(document.title);
  }

  if (!title) return null;
  return `${title}\n${url}`;
}

/**
 * 按 BV 号找视频卡片，从卡片中取干净标题
 */
function getTitleFromVideoCard(bvid: string): string {
  const linkSelectors = [
    `a[href*="/video/${bvid}"]`,
    `a[href*="${bvid}"]`,
  ];

  for (const sel of linkSelectors) {
    const link = document.querySelector<HTMLAnchorElement>(sel);
    if (!link) continue;

    // 从链接向上找卡片容器
    const card = link.closest<HTMLElement>(
      '.bili-video-card, .video-card, [class*="video-card"]'
    );

    if (card) {
      const titleEl = card.querySelector<HTMLElement>(
        '.bili-video-card__info--tit, .title, h3'
      );
      const t =
        titleEl?.getAttribute('title') || titleEl?.textContent?.trim();
      if (t) return t;
    }

    // 没有卡片容器时，退化到链接自身的 title 或文本
    const t = link.getAttribute('title') || link.textContent?.trim();
    if (t && t.length > 3) return t;
  }

  return '';
}

/**
 * 清理 document.title 中的平台后缀和稍后再看用户名
 */
function cleanBilibiliTitle(raw: string): string {
  let title = raw.trim();

  // 去掉 B 站通用后缀（覆盖视频页、稍后再看页各种写法）
  title = title
    .replace(/[-_\s]*哔哩哔哩[_\s]*bilibili\s*$/i, '')
    .replace(/[-_\s]*哔哩哔哩视频\s*$/i, '')
    .replace(/[-_\s]*稍后再看[-_\s]*哔哩哔哩视频\s*$/i, '')
    .replace(/[-_\s]*稍后再看[-_\s]*哔哩哔哩\s*$/i, '')
    .replace(/[-_\s]*稍后再看\s*$/i, '');

  // 稍后再看页：去掉末尾 "-用户名" 段
  if (window.location.pathname.includes('watchlater')) {
    const username = getBilibiliUsername();
    if (username) {
      const esc = username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      title = title.replace(new RegExp(`[-_\\s]*${esc}\\s*$`, 'i'), '');
    } else {
      // 兜底：去掉末尾纯英文/数字/下划线的一段（纯英文用户名常见形态）
      title = title.replace(/[-_\s][A-Za-z0-9_]+$/, '');
    }
  }

  return title.trim();
}

function getBilibiliUsername(): string {
  const selectors = [
    '.header-entry-mini',
    '.bili-header .header-entry-mini',
    '.bili-header__bar .header-entry-mini',
    '.nav-user .header-entry-mini',
    '[class*="header-entry-mini"]',
  ];

  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement>(sel);
    const name =
      el?.getAttribute('title') || el?.textContent?.trim() || '';
    // 过滤掉纯数字或过长的文本，避免取到错误内容
    if (name && name.length < 30 && !/^[\d\s]+$/.test(name)) {
      return name;
    }
  }
  return '';
}