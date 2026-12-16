import { copyText } from '../utils/clipboard';
import { showToast } from '../utils/ui';
import { handleZhihuShare } from '../utils/zhihu';
import { handleWeiboShare, markWeiboAnchor } from '../utils/weibo';
import { handleBilibiliShare } from '../utils/bilibili';

export default defineContentScript({
  matches: [
    '*://*.bilibili.com/video/*',
    '*://*.bilibili.com/list/watchlater*',
    '*://*.zhihu.com/question/*',
    '*://*.zhihu.com/search*',
    '*://*.zhihu.com/people/*',
    '*://zhuanlan.zhihu.com/p/*',
    '*://weibo.com/*',
    '*://*.weibo.com/*',
  ],
  main() {
    let lastRightClickedElement: HTMLElement | null = null;

    document.addEventListener(
      'contextmenu',
      (e) => {
        // 兼容 SVG 图标，不只认 HTMLElement
        if (!(e.target instanceof Element)) return;

        const targetEl =
          e.target instanceof HTMLElement ? e.target : e.target.parentElement;
        if (!targetEl) return;

        lastRightClickedElement = targetEl;

        // 微博专用：给正文打锚点；其他平台即使匹配不到也无副作用
        markWeiboAnchor(targetEl);
      },
      true
    );

    browser.runtime.onMessage.addListener((message) => {
      if (message?.type === 'COPY_BILIBILI_SHARE') {
        handleBilibiliShare(message.url, message.bvid).then(async (result) => {
          if (result) {
            const ok = await copyText(result);
            showToast(ok ? '已复制视频分享内容' : '复制失败', !ok);
          } else {
            showToast('未能获取视频标题', true);
          }
        });
      }

      if (message?.type === 'COPY_ZHIHU_SHARE') {
        handleZhihuShare(lastRightClickedElement).then(async (result) => {
          if (result) {
            const ok = await copyText(result);
            showToast(ok ? '已复制知乎分享内容' : '复制失败', !ok);
          } else {
            showToast('未能定位到回答或文章，请在正文区域右键', true);
          }
        });
      }

      if (message?.type === 'COPY_WEIBO_SHARE') {
        handleWeiboShare(lastRightClickedElement).then(async (result) => {
          if (result) {
            const ok = await copyText(result);
            showToast(ok ? '已复制微博分享内容' : '复制失败', !ok);
          } else {
            showToast('未能定位到微博正文，请在正文附近右键', true);
          }
        });
      }
    });
  },
});