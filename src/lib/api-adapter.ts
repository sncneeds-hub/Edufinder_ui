// Adapter layer to convert between MongoDB documents and existing Institution types
import { Institution, Category, PopularCity, Review } from './db';
import { InstitutionDocument, CategoryDocument, CityDocument, ReviewDocument } from '@/types/api';

/**
 * Converts MongoDB InstitutionDocument to legacy Institution type
 */
export function mongoToInstitution(doc: InstitutionDocument): Institution {
  return {
    id: doc._id,
    name: doc.name,
    category: doc.category,
    location: {
      city: doc.location.city,
      state: doc.location.state,
      country: doc.location.country,
      address: doc.location.address
    },
    type: doc.type,
    rating: doc.rating,
    reviewCount: doc.reviewCount,
    logo: doc.media.logo,
    image: doc.media.banner,
    courses: doc.courses.map(c => c.name),
    fees: {
      min: doc.fees.min,
      max: doc.fees.max,
      currency: doc.fees.currency,
      period: doc.fees.period
    },
    facilities: doc.facilities,
    accreditation: doc.accreditation,
    description: doc.description,
    isFeatured: doc.isFeatured,
    ranking: doc.ranking,
    testRequirements: doc.testRequirements,
    visaInfo: doc.visaInfo,
    phone: doc.contact.phone,
    email: doc.contact.email,
    website: doc.contact.website,
    userId: doc.userId,
    status: doc.status,
    verified: doc.isVerified,
    mode: doc.metadata.mode,
    hasHostel: doc.metadata.hasHostel,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString()
  };
}

/**
 * Converts legacy Institution type to MongoDB InstitutionDocument
 */
export function institutionToMongo(inst: Institution): Omit<InstitutionDocument, '_id' | 'createdAt' | 'updatedAt'> {
  return {
    name: inst.name,
    slug: inst.name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-'),
    category: inst.category as any,
    location: {
      city: inst.location.city,
      state: inst.location.state,
      country: inst.location.country,
      address: inst.location.address
    },
    type: inst.type as any,
    rating: inst.rating,
    reviewCount: inst.reviewCount,
    media: {
      logo: inst.logo,
      banner: inst.image,
      gallery: []
    },
    courses: inst.courses.map(name => ({ name })),
    fees: {
      min: inst.fees.min,
      max: inst.fees.max,
      currency: inst.fees.currency,
      period: inst.fees.period as any
    },
    facilities: inst.facilities,
    accreditation: inst.accreditation,
    description: inst.description,
    isFeatured: inst.isFeatured,
    isVerified: inst.verified || false,
    status: inst.status || 'published',
    ranking: inst.ranking,
    testRequirements: inst.testRequirements,
    visaInfo: inst.visaInfo,
    contact: {
      phone: inst.phone,
      email: inst.email,
      website: inst.website
    },
    admissions: {
      process: 'Online application',
      requirements: []
    },
    metadata: {
      mode: inst.mode,
      hasHostel: inst.hasHostel,
      establishedYear: 2000
    },
    userId: inst.userId,
    stats: {
      views: 0,
      leads: 0,
      comparisons: 0,
      favorites: 0
    }
  };
}

/**
 * Converts MongoDB ReviewDocument to legacy Review type
 */
export function mongoToReview(doc: ReviewDocument): Review {
  return {
    id: doc._id,
    institutionId: doc.institutionId,
    userId: doc.userId,
    userName: doc.userName,
    rating: doc.rating,
    comment: doc.comment,
    status: doc.status,
    rejectionReason: doc.rejectionReason,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString()
  };
}

/**
 * Converts MongoDB CategoryDocument to legacy Category type
 */
export function mongoToCategory(doc: CategoryDocument): Category {
  return {
    id: doc.slug,
    title: doc.title,
    description: doc.description,
    icon: doc.icon,
    color: doc.color
  };
}

/**
 * Converts MongoDB CityDocument to legacy PopularCity type
 */
export function mongoToCity(doc: CityDocument): PopularCity {
  return {
    id: doc._id,
    name: doc.name,
    state: doc.state,
    image: doc.image
  };
}

/**
 * Batch conversion utilities
 */
export const mongoAdapter = {
  institutions: (docs: InstitutionDocument[]) => docs.map(mongoToInstitution),
  reviews: (docs: ReviewDocument[]) => docs.map(mongoToReview),
  categories: (docs: CategoryDocument[]) => docs.map(mongoToCategory),
  cities: (docs: CityDocument[]) => docs.map(mongoToCity)
};
