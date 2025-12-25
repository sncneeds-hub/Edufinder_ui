/**
 * Schema.org Structured Data Generator
 * Generates schema markup for various content types
 */

export interface InstitutionSchemaData {
  name: string;
  description: string;
  url: string;
  image?: string;
  logo?: string;
  address?: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  telephone?: string;
  email?: string;
  rating?: number;
  reviewCount?: number;
  courseCount?: number;
  accreditations?: string[];
  sameAs?: string[]; // Social media profiles
}

export interface CourseSchemaData {
  name: string;
  description?: string;
  url?: string;
  provider: string;
  duration?: string;
  price?: number;
  priceCurrency?: string;
  level?: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface FAQSchemaData {
  question: string;
  answer: string;
}

export interface ArticleSchemaData {
  headline: string;
  description: string;
  image?: string;
  datePublished: string;
  dateModified?: string;
  author: string;
  publisher: string;
}

/**
 * Generate Educational Organization Schema
 */
export const generateEducationalOrgSchema = (
  data: InstitutionSchemaData,
  siteUrl?: string
): object => {
  const baseUrl = siteUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://edufinder.com');

  const schema: any = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "name": data.name,
    "description": data.description,
    "url": data.url.startsWith('http') ? data.url : `${baseUrl}${data.url}`,
  };

  if (data.image) {
    schema.image = data.image.startsWith('http') ? data.image : `${baseUrl}${data.image}`;
  }

  if (data.logo) {
    schema.logo = {
      "@type": "ImageObject",
      "url": data.logo.startsWith('http') ? data.logo : `${baseUrl}${data.logo}`,
    };
  }

  if (data.address) {
    schema.address = {
      "@type": "PostalAddress",
      "streetAddress": data.address.streetAddress,
      "addressLocality": data.address.addressLocality,
      "addressRegion": data.address.addressRegion,
      "postalCode": data.address.postalCode,
      "addressCountry": data.address.addressCountry,
    };
  }

  if (data.telephone) {
    schema.telephone = data.telephone;
  }

  if (data.email) {
    schema.email = data.email;
  }

  if (data.accreditations && data.accreditations.length > 0) {
    schema.accreditation = data.accreditations.map(acc => ({
      "@type": "Organization",
      "name": acc,
    }));
  }

  if (data.sameAs && data.sameAs.length > 0) {
    schema.sameAs = data.sameAs;
  }

  // Add aggregateRating if available
  if (data.rating && data.reviewCount) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      "ratingValue": data.rating,
      "reviewCount": data.reviewCount,
    };
  }

  return schema;
};

/**
 * Generate Local Business Schema (for institution branches/locations)
 */
export const generateLocalBusinessSchema = (
  data: InstitutionSchemaData,
  siteUrl?: string
): object => {
  const baseUrl = siteUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://edufinder.com');

  const schema: any = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": data.name,
    "description": data.description,
    "url": data.url.startsWith('http') ? data.url : `${baseUrl}${data.url}`,
  };

  if (data.image) {
    schema.image = data.image.startsWith('http') ? data.image : `${baseUrl}${data.image}`;
  }

  if (data.address) {
    schema.address = {
      "@type": "PostalAddress",
      "streetAddress": data.address.streetAddress,
      "addressLocality": data.address.addressLocality,
      "addressRegion": data.address.addressRegion,
      "postalCode": data.address.postalCode,
      "addressCountry": data.address.addressCountry,
    };
  }

  if (data.telephone) {
    schema.telephone = data.telephone;
  }

  if (data.email) {
    schema.email = data.email;
  }

  if (data.rating && data.reviewCount) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      "ratingValue": data.rating,
      "reviewCount": data.reviewCount,
    };
  }

  return schema;
};

/**
 * Generate Course Schema
 */
export const generateCourseSchema = (
  data: CourseSchemaData,
  siteUrl?: string
): object => {
  const baseUrl = siteUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://edufinder.com');

  const schema: any = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": data.name,
    "description": data.description || "",
    "provider": {
      "@type": "Organization",
      "name": data.provider,
      "url": baseUrl,
    },
  };

  if (data.url) {
    schema.url = data.url.startsWith('http') ? data.url : `${baseUrl}${data.url}`;
  }

  if (data.duration) {
    schema.duration = data.duration;
  }

  if (data.level) {
    schema.educationLevel = data.level;
  }

  if (data.price !== undefined && data.priceCurrency) {
    schema.offers = {
      "@type": "Offer",
      "price": data.price,
      "priceCurrency": data.priceCurrency,
      "availability": "https://schema.org/InStock",
    };
  }

  return schema;
};

/**
 * Generate FAQ Schema
 */
export const generateFAQSchema = (faqs: FAQSchemaData[]): object => {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer,
      },
    })),
  };
};

/**
 * Generate Article/Blog Post Schema
 */
export const generateArticleSchema = (
  data: ArticleSchemaData,
  siteUrl?: string
): object => {
  const baseUrl = siteUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://edufinder.com');

  const schema: any = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": data.headline,
    "description": data.description,
    "datePublished": data.datePublished,
    "author": {
      "@type": "Organization",
      "name": data.author,
    },
    "publisher": {
      "@type": "Organization",
      "name": data.publisher,
      "logo": {
        "@type": "ImageObject",
        "url": `${baseUrl}/favicon.svg`,
      },
    },
  };

  if (data.dateModified) {
    schema.dateModified = data.dateModified;
  }

  if (data.image) {
    schema.image = {
      "@type": "ImageObject",
      "url": data.image.startsWith('http') ? data.image : `${baseUrl}${data.image}`,
    };
  }

  return schema;
};

/**
 * Generate Breadcrumb Schema
 */
export const generateBreadcrumbSchema = (
  items: Array<{ name: string; url: string }>,
  siteUrl?: string
): object => {
  const baseUrl = siteUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://edufinder.com');

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url.startsWith('http') ? item.url : `${baseUrl}${item.url}`,
    })),
  };
};

/**
 * Generate Organization Schema (for company info)
 */
export const generateOrganizationSchema = (
  data: {
    name: string;
    description: string;
    url: string;
    logo?: string;
    sameAs?: string[];
    contactPoint?: {
      type: string;
      telephone: string;
      email?: string;
    };
  },
  siteUrl?: string
): object => {
  const baseUrl = siteUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://edufinder.com');

  const schema: any = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": data.name,
    "description": data.description,
    "url": data.url.startsWith('http') ? data.url : `${baseUrl}${data.url}`,
  };

  if (data.logo) {
    schema.logo = data.logo.startsWith('http') ? data.logo : `${baseUrl}${data.logo}`;
  }

  if (data.sameAs && data.sameAs.length > 0) {
    schema.sameAs = data.sameAs;
  }

  if (data.contactPoint) {
    schema.contactPoint = {
      "@type": "ContactPoint",
      "contactType": data.contactPoint.type,
      "telephone": data.contactPoint.telephone,
      ...(data.contactPoint.email && { "email": data.contactPoint.email }),
    };
  }

  return schema;
};

/**
 * Generate Product Schema (for educational offerings/packages)
 */
export const generateProductSchema = (
  data: {
    name: string;
    description: string;
    image?: string;
    price: number;
    priceCurrency: string;
    availability?: string;
    rating?: number;
    reviewCount?: number;
  },
  siteUrl?: string
): object => {
  const baseUrl = siteUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://edufinder.com');

  const schema: any = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": data.name,
    "description": data.description,
  };

  if (data.image) {
    schema.image = data.image.startsWith('http') ? data.image : `${baseUrl}${data.image}`;
  }

  schema.offers = {
    "@type": "Offer",
    "price": data.price,
    "priceCurrency": data.priceCurrency,
    "availability": data.availability || "https://schema.org/InStock",
  };

  if (data.rating && data.reviewCount) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      "ratingValue": data.rating,
      "reviewCount": data.reviewCount,
    };
  }

  return schema;
};
