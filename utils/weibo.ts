export const WEIBO_TEXT_SELECTOR =
  "[class*='_wbtext'], [class*='WB_text'], .weibo-text, .txt, [node-type='feed_list_content']";

export const WEIBO_CARD_SELECTOR =
  ".card-feed, .card-wrap, .WB_cardwrap, [action-type='feed_list_item'], article, [class*='Feed_wrap']";

/**
 * 右键发生时，给最近的微博正文元素打锚点
 */
export function markWeiboAnchor(targetEl: HTMLElement): void {
  // 尝试向上找正文
  let textEl = targetEl.closest<HTMLElement>(WEIBO_TEXT_SELECTOR);

  if (!textEl) {
    const card = targetEl.closest<HTMLElement>(WEIBO_CARD_SELECTOR);
    if (card) {
      textEl = card.querySelector<HTMLElement>(WEIBO_TEXT_SELECTOR);
    }
  }

  if (textEl) {
    document
      .querySelectorAll('[data-weibo-anchor]')
      .forEach((el) => el.removeAttribute('data-weibo-anchor'));
    textEl.setAttribute('data-weibo-anchor', 'true');
  }
}

/**
 * 微博分享核心逻辑
 */
export async function handleWeiboShare(
  clickedElement: HTMLElement | null
): Promise<string | null> {
  if (!clickedElement) return null;

  let textEl = document.querySelector<HTMLElement>(
    '[data-weibo-anchor="true"]'
  );
  if (!textEl) {
    const card = clickedElement.closest<HTMLElement>(WEIBO_CARD_SELECTOR);
    textEl =
      clickedElement.closest<HTMLElement>(WEIBO_TEXT_SELECTOR) ||
      card?.querySelector<HTMLElement>(WEIBO_TEXT_SELECTOR) ||
      null;
  }
  if (!textEl) return null;

  // 提取正文，处理隐藏字符和截断
  let content = textEl.textContent || '';
  // 删除零宽字符（\u200B 等）和多余空格
  content = content
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!content) return null;

  const config = await browser.storage.sync.get<{ weiboLimit: number }>({
    weiboLimit: 35,
  });
  const limit = config.weiboLimit;

  if (content.length > limit) {
    content = content.slice(0, limit) + '…';
  }

  let weiboUrl = '';
  let currentNode: HTMLElement | null = textEl;

  for (let i = 0; i < 10; i++) {
    if (!currentNode) break;

    const possibleLinks = Array.from(
      currentNode.querySelectorAll<HTMLAnchorElement>('a')
    );
    for (const a of possibleLinks) {
      const href = a.getAttribute('href') || '';
      const m =
        href.match(/weibo\.com\/(\d+)\/([A-Za-z0-9]+)/) ||
        href.match(/^\/(\d+)\/([A-Za-z0-9]+)/);

      if (m) {
        const text = a.textContent || '';
        const title = a.title || '';
        const isTimeLink =
          a.className.includes('_time_') ||
          a.closest('.from') !== null ||
          a.closest('header') !== null ||
          /分钟前|今天|昨天|月.*日|-\d{2}-\d{2}/.test(text) ||
          title.includes('-');

        if (isTimeLink) {
          weiboUrl = `https://weibo.com/${m[1]}/${m[2]}`;
          break;
        }
      }
    }

    if (weiboUrl) break;
    currentNode = currentNode.parentElement;
  }

  if (!weiboUrl) {
    const globalTimeLink = document.querySelector<HTMLAnchorElement>(
      '.from a, a[class*="_time_"]'
    );
    if (globalTimeLink) {
      const href = globalTimeLink.getAttribute('href') || '';
      const m =
        href.match(/weibo\.com\/(\d+)\/([A-Za-z0-9]+)/) ||
        href.match(/^\/(\d+)\/([A-Za-z0-9]+)/);
      if (m) weiboUrl = `https://weibo.com/${m[1]}/${m[2]}`;
    }
  }

  if (!weiboUrl) return null;

  return `${content}\n${weiboUrl}`;
}