import axios from "axios";
import * as cheerio from "cheerio";

export interface ScrapedArticle {
  title: string;
  url: string;
  content: string;
  publishedAt?: Date;
}

export async function scrapeWebsite(url: string, topics: string[]): Promise<ScrapedArticle[]> {
  try {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const $ = cheerio.load(response.data);
    const articles: ScrapedArticle[] = [];

    // Common article selectors
    const articleSelectors = [
      'article',
      '.article',
      '.post',
      '.entry',
      '.news-item',
      '[class*="article"]',
      '[class*="post"]'
    ];

    const foundArticles = new Set<string>();

    for (const selector of articleSelectors) {
      $(selector).each((_, element) => {
        const $article = $(element);
        
        // Extract title
        const titleElement = $article.find('h1, h2, h3, .title, [class*="title"], [class*="headline"]').first();
        const title = titleElement.text().trim();
        
        if (!title || foundArticles.has(title)) return;

        // Check if title matches topics
        const titleLower = title.toLowerCase();
        const matchesTopic = topics.length === 0 || topics.some(topic => 
          titleLower.includes(topic.toLowerCase())
        );

        if (!matchesTopic) return;

        // Extract link
        let articleUrl = $article.find('a').first().attr('href') || '';
        if (articleUrl && !articleUrl.startsWith('http')) {
          const baseUrl = new URL(url);
          articleUrl = new URL(articleUrl, baseUrl.origin).href;
        }

        // Extract content
        const contentElement = $article.find('p, .content, .excerpt, .summary, [class*="description"]');
        const content = contentElement.map((_, el) => $(el).text().trim()).get().join(' ').substring(0, 500);

        if (title && content) {
          foundArticles.add(title);
          articles.push({
            title,
            url: articleUrl || url,
            content,
            publishedAt: new Date()
          });
        }
      });

      if (articles.length >= 5) break;
    }

    // Fallback: extract from headings with links
    if (articles.length === 0) {
      $('h1 a, h2 a, h3 a').each((_, element) => {
        const $link = $(element);
        const title = $link.text().trim();
        
        if (!title || foundArticles.has(title)) return;

        const titleLower = title.toLowerCase();
        const matchesTopic = topics.length === 0 || topics.some(topic => 
          titleLower.includes(topic.toLowerCase())
        );

        if (!matchesTopic) return;

        let articleUrl = $link.attr('href') || '';
        if (articleUrl && !articleUrl.startsWith('http')) {
          const baseUrl = new URL(url);
          articleUrl = new URL(articleUrl, baseUrl.origin).href;
        }

        const content = $link.parent().next('p').text().trim().substring(0, 500);

        if (title) {
          foundArticles.add(title);
          articles.push({
            title,
            url: articleUrl || url,
            content: content || title,
            publishedAt: new Date()
          });
        }

        if (articles.length >= 10) return false;
      });
    }

    return articles.slice(0, 10);
  } catch (error) {
    console.error(`Error scraping ${url}:`, error);
    return [];
  }
}

export async function scrapeMultipleSources(
  sources: { url: string; enabled: boolean }[],
  topics: string[]
): Promise<Map<string, ScrapedArticle[]>> {
  const results = new Map<string, ScrapedArticle[]>();
  
  const enabledSources = sources.filter(s => s.enabled);
  
  const scrapePromises = enabledSources.map(async (source) => {
    const articles = await scrapeWebsite(source.url, topics);
    return { source: source.url, articles };
  });

  const scrapedResults = await Promise.allSettled(scrapePromises);
  
  scrapedResults.forEach((result) => {
    if (result.status === 'fulfilled') {
      results.set(result.value.source, result.value.articles);
    }
  });

  return results;
}
