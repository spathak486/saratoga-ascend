import { cleanHeadingHtml, stripHtml } from '@/lib/utils/text';
import React from 'react';
import { Container, Heading, Text } from '../atoms';
import { LatestNewsCard, type LatestNewsCardProps } from '../molecules/LatestNewsCard';
import { LatestNewsCarousel } from '../molecules/LatestNewsCarousel';
import { strapiUrl, strapiToken } from '@/lib/api/config';

export interface LatestNewsSectionProps {
  title?: string;
  subTitle?: string;
  blogs?: any;
  news?: any;
}

export const LatestNewsSection = async ({
  title = 'Latest news and insights',
  subTitle = 'Success is built on consistent effort.',
  blogs = [],
  news = [],
}: LatestNewsSectionProps) => {
  let displayBlogs = Array.isArray(blogs) ? blogs : (blogs?.data || []);
  let displayNews = Array.isArray(news) ? news : (news?.data || []);

  // Default Fallback
  if (displayBlogs.length === 0 && displayNews.length === 0) {
    try {
      const headers: HeadersInit = {};
      if (strapiToken) {
        headers['Authorization'] = `Bearer ${strapiToken}`;
      }

      const [blogsRes, newsRes] = await Promise.all([
        fetch(`${strapiUrl}/api/blogs?populate=*&sort=createdAt:desc&pagination[limit]=2`, { 
          next: { revalidate: 60 },
          headers 
        }),
        fetch(`${strapiUrl}/api/news-articles?populate=*&sort=createdAt:desc&pagination[limit]=1`, { 
          next: { revalidate: 60 },
          headers 
        })
      ]);
      const blogsData = await blogsRes.json();
      const newsData = await newsRes.json();
      
      displayBlogs = blogsData.data || [];
      displayNews = newsData.data || [];
    } catch (e) {
      console.error('Failed to fetch default insights', e);
    }
  } else {
    // Exact rules: 2 Blogs 1 News, or 2 News 1 Blog
    if (displayBlogs.length >= 2 && displayNews.length >= 1) {
      displayBlogs = displayBlogs.slice(0, 2);
      displayNews = displayNews.slice(0, 1);
    } else if (displayNews.length >= 2 && displayBlogs.length >= 1) {
      displayNews = displayNews.slice(0, 2);
      displayBlogs = displayBlogs.slice(0, 1);
    }
  }

  // Combine both arrays
  const combinedItems = [...displayBlogs, ...displayNews].slice(0, 3);

  // Map to LatestNewsCardProps
  const ARTICLES: LatestNewsCardProps[] = combinedItems.map(item => {
    let dateStr = 'Date not set';
    if (item.articleDate) {
      dateStr = new Date(item.articleDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } else if (item.publishedAt) {
      dateStr = new Date(item.publishedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }

    const readTime = item.readTime ? `${item.readTime} min read` : '5 min read';
    
    let imageUrl = '/images/placeholder.png';
    if (item.image?.url) {
      imageUrl = item.image.url.startsWith('http') ? item.image.url : `${strapiUrl}${item.image.url}`;
    }
    
    return {
      title: item.title || 'Untitled',
      meta: `${readTime} · ${dateStr}`,
      href: item.slug ? `/${item.slug}` : '/newsroom',
      imageSrc: imageUrl,
      badge: item.categoryType || 'Blog',
    };
  });

  return (
    <section
      aria-labelledby="latest-news-heading"
      className="bg-latest-news relative overflow-hidden py-5 xl:pt-10 xl:pb-[4.9375rem]"
    >
      {/* Desktop padding from Figma 1899:2610 — 40px top, 40px header→cards, 79px bottom */}
      <Container className="max-sm:px-5! sm:max-xl:px-[var(--spacing-gutter)]! md:px-8">
        <div className="flex flex-col items-start gap-3 xl:gap-[0.75rem]">
          <Heading
            id="latest-news-heading"
            level={2}
            size="section"
            tone="onDark"
            className="text-left font-normal tracking-normal text-white max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
          >
            <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title ?? '') }} />
          </Heading>
          {subTitle && (
            <Text
              as="p"
              size="sectionLead"
              tone="inherit"
              className="text-left text-white max-xl:text-base max-xl:leading-[1.375rem]"
            >
              {stripHtml(subTitle)}
            </Text>
          )}
        </div>

        <div className="mt-10 hidden gap-grid xl:grid xl:grid-cols-3">
          {ARTICLES.map((article, idx) => (
            <LatestNewsCard key={`${article.title}-${idx}`} {...article} />
          ))}
        </div>

        <LatestNewsCarousel articles={ARTICLES} />
      </Container>
    </section>
  );
};
