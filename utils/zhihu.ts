/**
 * 统一处理知乎回答与文章的分享
 */
export async function handleZhihuShare(
  clickedElement: HTMLElement | null
): Promise<string | null> {
  if (!clickedElement) return null;

  // 如果是专栏详情页（zhuanlan.zhihu.com），整页就是一篇文章，直接提取
  if (window.location.hostname === 'zhuanlan.zhihu.com') {
    return extractArticleShare(null);
  }

  // 核心：同时向上查找回答容器或文章容器
  const container = clickedElement.closest(
    '.AnswerItem, .ArticleItem, .List-item, .ContentItem'
  ) as HTMLElement | null;

  if (!container) {
    // 兜底：如果在知乎主站，但用户点在了明确的文章正文区域（如活动页、特殊推荐），也按文章处理
    if (clickedElement.closest('.Post-RichText, .RichText')) {
      return extractArticleShare(null);
    }
    return null;
  }

  // 根据容器类型分流处理
  const isArticle = container.matches('.ArticleItem') || 
                    container.querySelector('h1.Post-Title') !== null;

  if (isArticle) {
    return extractArticleShare(container);
  } else {
    return extractAnswerShare(container);
  }
}

/**
 * 提取知乎回答的分享文本
 * 格式：问题标题 - 答主ID的回答\n回答链接
 */
function extractAnswerShare(container: HTMLElement): string | null {
  const authorLink = container.querySelector<HTMLAnchorElement>(
    '.AuthorInfo-content .UserLink-link'
  );
  const authorId = authorLink?.textContent?.trim() || '匿名用户';

  // —— 1. 全新提取问题标题的逻辑 ——
  let questionTitle = '';
  
  // 优先从回答卡片内部的标题链接中提取（适用于搜索结果页、个人主页）
  const innerTitleEl = container.querySelector('.ContentItem-title a, h2.ContentItem-title');
  if (innerTitleEl) {
    questionTitle = innerTitleEl.textContent?.trim() || '';
  }
  
  // 如果卡片内没有（说明大概率在独立的问题详情页），从全局 h1 提取
  if (!questionTitle) {
    questionTitle = document.querySelector<HTMLHeadingElement>('h1.QuestionHeader-title')?.textContent?.trim() || '';
  }
  
  // 最后的兜底：直接从 document.title 提取，并去掉可能带上的“ - 搜索结果”或“ - 知乎”后缀
  if (!questionTitle) {
    questionTitle = document.title.replace(/ - 搜索结果$/, '').replace(/ - 知乎$/, '');
  }

  // —— 2. 提取回答链接 ——
  const timeLink = container.querySelector<HTMLAnchorElement>(
    '.ContentItem-time a, .ContentItem-time span a'
  );
  let answerUrl = timeLink?.href || '';

  if (!answerUrl) {
    const metaUrl = document.querySelector<HTMLMetaElement>(
      'meta[property="og:url"]'
    )?.content;
    answerUrl = metaUrl || window.location.href;
  }

  const answerMatch = answerUrl.match(/\/question\/(\d+)\/answer\/(\d+)/);
  if (!answerMatch) return null;

  const normalizedAnswerUrl = `https://www.zhihu.com/question/${answerMatch[1]}/answer/${answerMatch[2]}`;

  // —— 3. 拼装最终文本 ——
  return `${questionTitle} - ${authorId}的回答\n${normalizedAnswerUrl}`;
}

/**
 * 提取知乎文章的分享文本
 * 格式：文章标题 - 作者名的文章\n文章链接
 */
function extractArticleShare(container: HTMLElement | null): string | null {
  // 1. 提取文章标题
  let title = '';
  if (container) {
    title = container.querySelector<HTMLElement>('.ContentItem-title')?.textContent?.trim() || '';
  }
  if (!title) {
    title = document.querySelector<HTMLHeadingElement>('h1.Post-Title')?.textContent?.trim() ||
            document.title.replace(/ - 知乎$/, '').replace(/ - 搜索结果$/, '');
  }

  // 2. 提取作者名
  let author = '';
  if (container) {
    author = container.querySelector<HTMLElement>('.AuthorInfo-name')?.textContent?.trim() ||
             container.querySelector<HTMLAnchorElement>('.AuthorInfo-content .UserLink-link')?.textContent?.trim() || '';
  }
  if (!author) {
    author = document.querySelector<HTMLElement>('.AuthorInfo-name')?.textContent?.trim() ||
             document.querySelector<HTMLAnchorElement>('.AuthorInfo-content .UserLink-link')?.textContent?.trim() ||
             '佚名';
  }

  // 3. 提取并规范化文章链接
  let articleUrl = '';
  if (container) {
    articleUrl = container.querySelector<HTMLAnchorElement>('a[href*="/p/"]')?.href || '';
  }
  if (!articleUrl) {
    articleUrl = window.location.href;
  }

  const articleMatch = articleUrl.match(/\/p\/(\d+)/);
  if (!articleMatch) return null;

  const normalizedArticleUrl = `https://zhuanlan.zhihu.com/p/${articleMatch[1]}`;

  // —— 4. 拼装最终文本） ——
  return `${title} - ${author}的文章\n${normalizedArticleUrl}`;
}