import { Helmet } from 'react-helmet-async';

export type SchemaType = 'WebSite' | 'WebPage' | 'Article' | 'EducationalOrganization' | 'Course' | 'ItemList' | 'BreadcrumbList' | 'FAQPage' | 'Organization' | 'LocalBusiness';

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'profile' | 'place';
  structuredData?: object;
  breadcrumbs?: Array<{ name: string; item: string }>;
  schemaType?: SchemaType;
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
}

export function SEO({ 
  title, 
  description, 
  keywords, 
  image = '/og-image.jpg', 
  url,
  type = 'website',
  structuredData,
  breadcrumbs,
  schemaType = 'WebPage',
  publishedTime,
  modifiedTime,
  author = 'EduFinder India',
  section
}: SEOProps) {
  // Get site URL from environment or use window location
  const getSiteUrl = () => {
    // In production, use the actual domain
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    // Fallback for SSR
    return 'https://edufinder-india-v5-fv3dmol2.sites.blink.new';
  };

  const fullTitle = title.includes('EduFinder') ? title : `${title} | EduFinder India`;
  const siteUrl = getSiteUrl();
  const fullUrl = url ? (url.startsWith('http') ? url : `${siteUrl}${url}`) : siteUrl;
  const fullImage = image && image.startsWith('http') ? image : `${siteUrl}${image}`;

  // Base Schema
  const schemas = [];

  // 1. Breadcrumb Schema
  if (breadcrumbs && breadcrumbs.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": crumb.name,
        "item": crumb.item.startsWith('http') ? crumb.item : `${siteUrl}${crumb.item}`
      }))
    });
  }

  // 2. Main Entity Schema (Organization, Course, etc)
  if (structuredData) {
    schemas.push(structuredData);
  } else {
    // Default Fallback Schemas based on schemaType
    if (schemaType === 'EducationalOrganization') {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "EducationalOrganization",
        "name": fullTitle.split('|')[0].trim(),
        "url": fullUrl,
        "logo": `${siteUrl}/favicon.svg`
      });
    } else if (schemaType === 'Organization') {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": fullTitle.split('|')[0].trim(),
        "url": fullUrl,
        "description": description,
        "logo": `${siteUrl}/favicon.svg`
      });
    } else if (schemaType === 'LocalBusiness') {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": fullTitle.split('|')[0].trim(),
        "url": fullUrl,
        "description": description,
        "logo": `${siteUrl}/favicon.svg`
      });
    } else if (schemaType === 'Article') {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": fullTitle,
        "image": fullImage,
        "author": {
          "@type": "Organization",
          "name": author
        },
        "publisher": {
          "@type": "Organization",
          "name": "EduFinder India",
          "logo": {
            "@type": "ImageObject",
            "url": `${siteUrl}/favicon.svg`
          }
        },
        "datePublished": publishedTime,
        "dateModified": modifiedTime || publishedTime,
        "description": description
      });
    } else if (schemaType === 'FAQPage') {
      // Note: FAQPage schema should include mainEntity with Questions in structuredData param
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": []  // Should be passed via structuredData param
      });
    } else if (schemaType === 'WebPage' || schemaType === 'WebSite') {
        schemas.push({
            "@context": "https://schema.org",
            "@type": schemaType,
            "name": fullTitle,
            "description": description,
            "url": fullUrl
        });
    }
  }

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="author" content={author} />
      <meta name="robots" content="index, follow" />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={fullImage} />
      <meta property="og:site_name" content="EduFinder India" />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={fullUrl} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={fullImage} />
      
      {/* Article Specific Metas */}
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
      {section && <meta property="article:section" content={section} />}

      {/* Canonical */}
      <link rel="canonical" href={fullUrl} />
      
      {/* Structured Data */}
      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
