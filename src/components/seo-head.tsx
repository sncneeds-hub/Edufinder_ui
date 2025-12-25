import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SEO, SchemaType } from './SEO';
import { getCanonicalUrl, generateMetaDescription, generateMetaTitle } from '@/lib/url-utils';

export interface SEOHeadProps {
  title: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  canonical?: string;
  type?: 'website' | 'article' | 'profile' | 'place';
  schemaType?: SchemaType;
  structuredData?: object;
  breadcrumbs?: Array<{ name: string; item: string }>;
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
  twitterCard?: 'summary' | 'summary_large_image' | 'app' | 'player';
  twitterCreator?: string;
  twitterSite?: string;
  ogType?: string;
  siteName?: string;
  locale?: string;
  robots?: string;
  charset?: string;
  viewport?: string;
  themeColor?: string;
  imageWidth?: number;
  imageHeight?: number;
  jsonLd?: object[];
  alternates?: Array<{ hrefLang: string; href: string }>;
  preloadImages?: string[];
  prefetchLinks?: string[];
}

/**
 * Enhanced SEO Head Component
 * Provides comprehensive SEO optimization with schema markup, OG tags, and more
 */
export function SEOHead({
  title,
  description,
  keywords,
  image,
  url,
  canonical,
  type = 'website',
  schemaType = 'WebPage',
  structuredData,
  breadcrumbs,
  publishedTime,
  modifiedTime,
  author = 'EduFinder India',
  section,
  twitterCard = 'summary_large_image',
  twitterCreator,
  twitterSite = '@EduFinderIndia',
  ogType = type,
  siteName = 'EduFinder India',
  locale = 'en_IN',
  robots = 'index, follow',
  charset = 'UTF-8',
  viewport = 'width=device-width, initial-scale=1.0',
  themeColor = '#0ea5e9',
  imageWidth = 1200,
  imageHeight = 630,
  jsonLd = [],
  alternates = [],
  preloadImages = [],
  prefetchLinks = [],
}: SEOHeadProps) {
  const canonicalUrl = canonical || getCanonicalUrl(url);
  
  const optimizedDescription = description
    ? generateMetaDescription(description, 160)
    : generateMetaDescription(`${title} | EduFinder India - Educational Institution Directory`, 160);

  const optimizedTitle = title.includes('EduFinder')
    ? title
    : generateMetaTitle(`${title} | EduFinder India`, 60);

  return (
    <>
      <Helmet>
        <meta charSet={charset} />
        <meta name="viewport" content={viewport} />
        <meta name="theme-color" content={themeColor} />
        <meta name="robots" content={robots} />
        <meta name="author" content={author} />
        <meta name="language" content="en-IN" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />

        <link rel="canonical" href={canonicalUrl} />

        {alternates.map((alt) => (
          <link
            key={alt.hrefLang}
            rel="alternate"
            hrefLang={alt.hrefLang}
            href={alt.href}
          />
        ))}

        {preloadImages.map((imgUrl) => (
          <link
            key={imgUrl}
            rel="preload"
            as="image"
            href={imgUrl}
            type="image/webp"
          />
        ))}

        {prefetchLinks.map((prefetchUrl) => (
          <link
            key={prefetchUrl}
            rel="prefetch"
            href={prefetchUrl}
          />
        ))}

        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="format-detection" content="telephone=no" />

        {jsonLd.map((schema, index) => (
          <script key={index} type="application/ld+json">
            {JSON.stringify(schema)}
          </script>
        ))}

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "EduFinder India",
            "alternateName": ["EduFinder", "EduDirectory"],
            "url": "https://edufinder-india-v5-fv3dmol2.sites.blink.new",
            "logo": "https://edufinder-india-v5-fv3dmol2.sites.blink.new/favicon.svg",
            "description": "Educational Institution Directory - Discover, compare, and explore schools, colleges, universities across India and abroad",
            "sameAs": [
              "https://www.facebook.com/edufinder",
              "https://twitter.com/EduFinderIndia",
              "https://www.linkedin.com/company/edufinder",
            ],
            "contactPoint": {
              "@type": "ContactPoint",
              "contactType": "Customer Support",
              "email": "support@edufinder.com",
              "availableLanguage": ["en", "hi"],
            },
            "address": {
              "@type": "PostalAddress",
              "addressCountry": "IN",
              "addressLocality": "India",
            },
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "EduFinder India",
            "url": "https://edufinder-india-v5-fv3dmol2.sites.blink.new",
            "potentialAction": {
              "@type": "SearchAction",
              "target": {
                "@type": "EntryPoint",
                "urlTemplate": "https://edufinder-india-v5-fv3dmol2.sites.blink.new/search?q={search_term_string}",
              },
              "query-input": "required name=search_term_string",
            },
          })}
        </script>
      </Helmet>

      <SEO
        title={optimizedTitle}
        description={optimizedDescription}
        keywords={keywords}
        image={image}
        url={url || canonicalUrl}
        type={type}
        schemaType={schemaType}
        structuredData={structuredData}
        breadcrumbs={breadcrumbs}
        publishedTime={publishedTime}
        modifiedTime={modifiedTime}
        author={author}
        section={section}
      />
    </>
  );
}

export default SEOHead;
