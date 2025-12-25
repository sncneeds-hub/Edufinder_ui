// MongoDB-style mock data generator
import { InstitutionDocument, ReviewDocument, CategoryDocument, CityDocument } from '@/types/api';

// Indian cities with educational institutions
const INDIAN_CITIES = [
  { name: 'Bangalore', state: 'Karnataka', region: 'South' },
  { name: 'Mumbai', state: 'Maharashtra', region: 'West' },
  { name: 'Delhi', state: 'Delhi', region: 'North' },
  { name: 'Chennai', state: 'Tamil Nadu', region: 'South' },
  { name: 'Pune', state: 'Maharashtra', region: 'West' },
  { name: 'Hyderabad', state: 'Telangana', region: 'South' },
  { name: 'Kolkata', state: 'West Bengal', region: 'East' },
  { name: 'Ahmedabad', state: 'Gujarat', region: 'West' },
  { name: 'Jaipur', state: 'Rajasthan', region: 'North' },
  { name: 'Lucknow', state: 'Uttar Pradesh', region: 'North' },
  { name: 'Chandigarh', state: 'Chandigarh', region: 'North' },
  { name: 'Kochi', state: 'Kerala', region: 'South' },
  { name: 'Indore', state: 'Madhya Pradesh', region: 'Central' },
  { name: 'Bhopal', state: 'Madhya Pradesh', region: 'Central' },
  { name: 'Coimbatore', state: 'Tamil Nadu', region: 'South' },
];

const FOREIGN_CITIES = [
  { name: 'Cambridge', state: 'Massachusetts', country: 'USA' },
  { name: 'Oxford', state: 'Oxfordshire', country: 'UK' },
  { name: 'Toronto', state: 'Ontario', country: 'Canada' },
  { name: 'Singapore', state: 'Singapore', country: 'Singapore' },
  { name: 'Melbourne', state: 'Victoria', country: 'Australia' },
  { name: 'Munich', state: 'Bavaria', country: 'Germany' },
  { name: 'Zurich', state: 'Zurich', country: 'Switzerland' },
  { name: 'Paris', state: 'Île-de-France', country: 'France' },
  { name: 'Tokyo', state: 'Tokyo', country: 'Japan' },
  { name: 'Seoul', state: 'Seoul', country: 'South Korea' },
];

const SCHOOL_NAMES = [
  'Delhi Public School', 'Kendriya Vidyalaya', 'Ryan International', 
  'Chinmaya Vidyalaya', 'Bishop Cotton School', 'Amity International',
  'Greenwood High', 'The Heritage School', 'Lotus Valley', 'Shri Ram School'
];

const COLLEGE_NAMES = [
  'St. Joseph\'s College', 'Mount Carmel College', 'Presidency College',
  'Stella Maris College', 'Ramjas College', 'Hindu College', 'Fergusson College',
  'Symbiosis College', 'Christ College', 'MCC College'
];

const UNIVERSITY_PREFIXES = ['National', 'State', 'Central', 'Institute of', 'Academy of'];
const UNIVERSITY_TYPES = ['Technology', 'Science', 'Management', 'Arts', 'Commerce'];

const COURSES_BY_CATEGORY: Record<string, string[]> = {
  School: ['Nursery - Class 12', 'CBSE', 'ICSE', 'State Board', 'IB Curriculum'],
  College: ['B.Com', 'B.Sc', 'B.A', 'BCA', 'BBA', 'B.Tech', 'B.E'],
  University: ['B.Tech', 'M.Tech', 'MBA', 'MCA', 'PhD', 'M.Sc', 'MA'],
  Professional: ['MBBS', 'B.E', 'LLB', 'B.Arch', 'BDS', 'B.Pharm', 'Nursing'],
  Foreign: ['MBA', 'MS', 'PhD', 'Computer Science', 'Engineering', 'Medicine', 'Law'],
  Online: ['Data Science', 'Digital Marketing', 'Web Development', 'MBA', 'Certification Courses']
};

const FACILITIES = [
  'Hostel', 'Library', 'Laboratory', 'Sports Complex', 'Cafeteria',
  'Auditorium', 'Computer Center', 'WiFi', 'Transport', 'Medical Center',
  'Gym', 'Swimming Pool', 'Smart Classrooms', 'Research Center', 'Playground'
];

const ACCREDITATIONS = [
  'NAAC A++', 'NAAC A+', 'NAAC A', 'UGC Approved', 'AICTE Approved',
  'NIRF Ranked', 'NBA Accredited', 'ISO Certified', 'CBSE Affiliated',
  'ICSE Affiliated', 'IB Authorized', 'Cambridge Affiliated'
];

// Generate a realistic slug
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

// Generate random institution
function generateInstitution(
  id: string,
  category: InstitutionDocument['category'],
  index: number
): InstitutionDocument {
  const isForeign = category === 'Foreign';
  const cityData = isForeign 
    ? FOREIGN_CITIES[index % FOREIGN_CITIES.length]
    : INDIAN_CITIES[index % INDIAN_CITIES.length];

  let name: string;
  if (category === 'School') {
    name = SCHOOL_NAMES[index % SCHOOL_NAMES.length] + ' ' + cityData.name;
  } else if (category === 'College') {
    name = COLLEGE_NAMES[index % COLLEGE_NAMES.length] + ' ' + cityData.name;
  } else {
    const prefix = UNIVERSITY_PREFIXES[index % UNIVERSITY_PREFIXES.length];
    const type = UNIVERSITY_TYPES[index % UNIVERSITY_TYPES.length];
    name = `${prefix} ${type}, ${cityData.name}`;
  }

  const rating = 3.5 + Math.random() * 1.5;
  const reviewCount = Math.floor(Math.random() * 2000) + 50;
  const isFeatured = Math.random() > 0.7;
  const isVerified = Math.random() > 0.3;

  // Fees based on category
  let feesMin: number, feesMax: number, currency: string;
  if (isForeign) {
    feesMin = 30000 + Math.floor(Math.random() * 20000);
    feesMax = feesMin + Math.floor(Math.random() * 30000);
    currency = ['USD', 'GBP', 'CAD', 'EUR', 'AUD', 'SGD'][index % 6];
  } else {
    if (category === 'School') {
      feesMin = 50000 + Math.floor(Math.random() * 100000);
      feesMax = feesMin + Math.floor(Math.random() * 50000);
    } else if (category === 'Professional') {
      feesMin = 200000 + Math.floor(Math.random() * 300000);
      feesMax = feesMin + Math.floor(Math.random() * 200000);
    } else {
      feesMin = 20000 + Math.floor(Math.random() * 80000);
      feesMax = feesMin + Math.floor(Math.random() * 100000);
    }
    currency = 'INR';
  }

  const facilitiesList = FACILITIES
    .sort(() => Math.random() - 0.5)
    .slice(0, 5 + Math.floor(Math.random() * 5));

  const accreditationList = ACCREDITATIONS
    .sort(() => Math.random() - 0.5)
    .slice(0, 2 + Math.floor(Math.random() * 3));

  const courses = COURSES_BY_CATEGORY[category]
    .sort(() => Math.random() - 0.5)
    .slice(0, 3 + Math.floor(Math.random() * 4))
    .map(courseName => ({
      name: courseName,
      stream: category === 'Professional' ? ['Engineering', 'Medical', 'Law', 'Management'][index % 4] : undefined,
      duration: ['1 Year', '2 Years', '3 Years', '4 Years'][Math.floor(Math.random() * 4)]
    }));

  const document: InstitutionDocument = {
    _id: id,
    name,
    slug: generateSlug(name),
    category,
    location: {
      city: cityData.name,
      state: cityData.state,
      country: isForeign ? cityData.country! : 'India',
      address: `${Math.floor(Math.random() * 500) + 1} Main Road, ${cityData.name}`,
      coordinates: {
        lat: 12.9716 + (Math.random() - 0.5) * 20,
        lng: 77.5946 + (Math.random() - 0.5) * 20
      }
    },
    type: ['Public', 'Private', 'Deemed', 'International'][index % 4] as any,
    rating: parseFloat(rating.toFixed(1)),
    reviewCount,
    media: {
      logo: `https://images.unsplash.com/photo-${1500000000000 + index * 1000}?w=200&h=200&fit=crop`,
      banner: `https://images.unsplash.com/photo-${1600000000000 + index * 1000}?w=1200&h=400&fit=crop`,
      gallery: Array.from({ length: 3 }, (_, i) => 
        `https://images.unsplash.com/photo-${1550000000000 + index * 1000 + i * 100}?w=800&h=600&fit=crop`
      )
    },
    courses,
    fees: {
      min: feesMin,
      max: feesMax,
      currency,
      period: ['Yearly', 'Semester'][Math.floor(Math.random() * 2)] as any
    },
    facilities: facilitiesList,
    accreditation: accreditationList,
    description: `${name} is a ${isVerified ? 'premier' : 'well-established'} institution offering quality education with state-of-the-art facilities and experienced faculty. The institution is known for its academic excellence and holistic development approach.`,
    isFeatured,
    isVerified,
    status: 'published',
    ranking: isFeatured ? Math.floor(Math.random() * 100) + 1 : undefined,
    testRequirements: isForeign ? {
      ielts: 6.0 + Math.random() * 1.5,
      toefl: 80 + Math.floor(Math.random() * 30),
      gre: Math.random() > 0.5
    } : undefined,
    visaInfo: isForeign ? 'Student visa required' : undefined,
    contact: {
      phone: `+91-${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      email: `contact@${generateSlug(name)}.edu`,
      website: `https://www.${generateSlug(name)}.edu`
    },
    admissions: {
      process: 'Online application followed by entrance test and interview',
      deadline: `${['January', 'March', 'June', 'September'][index % 4]} ${new Date().getFullYear() + 1}`,
      requirements: ['10+2 Marks', 'Entrance Test', 'Personal Interview']
    },
    metadata: {
      mode: ['Online', 'Offline', 'Both'][index % 3] as any,
      hasHostel: Math.random() > 0.4,
      establishedYear: 1950 + Math.floor(Math.random() * 70),
      affiliatedTo: category !== 'School' ? `${cityData.state} University` : undefined
    },
    stats: {
      views: Math.floor(Math.random() * 50000) + 1000,
      leads: Math.floor(Math.random() * 500) + 10,
      comparisons: Math.floor(Math.random() * 1000) + 50,
      favorites: Math.floor(Math.random() * 2000) + 100
    },
    createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
    updatedAt: new Date()
  };

  return document;
}

// Generate multiple institutions
export function generateMockInstitutions(count: number = 100): InstitutionDocument[] {
  const institutions: InstitutionDocument[] = [];
  const categories: InstitutionDocument['category'][] = [
    'School', 'College', 'University', 'Professional', 'Foreign', 'Online'
  ];

  for (let i = 0; i < count; i++) {
    const category = categories[i % categories.length];
    institutions.push(generateInstitution(`inst_${i.toString().padStart(4, '0')}`, category, i));
  }

  return institutions;
}

// Generate categories
export function generateCategories(): CategoryDocument[] {
  return [
    {
      _id: 'cat_001',
      slug: 'schools',
      title: 'Schools (KG-12)',
      description: 'Find the best CBSE, ICSE, and International schools.',
      icon: 'School',
      color: 'bg-blue-100 text-blue-600',
      order: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: 'cat_002',
      slug: 'colleges',
      title: 'Colleges',
      description: 'Discover top PU and Degree colleges near you.',
      icon: 'Building2',
      color: 'bg-green-100 text-green-600',
      order: 2,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: 'cat_003',
      slug: 'universities',
      title: 'Universities',
      description: 'Explore leading universities for higher education.',
      icon: 'GraduationCap',
      color: 'bg-purple-100 text-purple-600',
      order: 3,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: 'cat_004',
      slug: 'professional',
      title: 'Professional',
      description: 'Engineering, Medical, MBA, and Law courses.',
      icon: 'Briefcase',
      color: 'bg-orange-100 text-orange-600',
      order: 4,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: 'cat_005',
      slug: 'foreign',
      title: 'Study Abroad',
      description: 'Top foreign universities and visa guidance.',
      icon: 'Globe',
      color: 'bg-teal-100 text-teal-600',
      order: 5,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: 'cat_006',
      slug: 'online',
      title: 'Online Learning',
      description: 'Distance education and skill certifications.',
      icon: 'Laptop',
      color: 'bg-indigo-100 text-indigo-600',
      order: 6,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];
}

// Generate popular cities
export function generatePopularCities(): CityDocument[] {
  return INDIAN_CITIES.slice(0, 6).map((city, index) => ({
    _id: `city_${index.toString().padStart(3, '0')}`,
    name: city.name,
    state: city.state,
    image: `https://images.unsplash.com/photo-${1596176530529 + index * 100000}?w=800&h=600&fit=crop`,
    institutionCount: Math.floor(Math.random() * 500) + 100,
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }));
}

// Generate reviews for an institution
export function generateReviews(institutionId: string, count: number = 10): ReviewDocument[] {
  const reviews: ReviewDocument[] = [];
  const names = ['Raj Kumar', 'Priya Sharma', 'Amit Patel', 'Sneha Reddy', 'Rahul Singh', 
                 'Divya Krishnan', 'Arjun Mehta', 'Kavya Nair', 'Rohan Gupta', 'Ananya Iyer'];

  for (let i = 0; i < count; i++) {
    reviews.push({
      _id: `rev_${institutionId}_${i.toString().padStart(3, '0')}`,
      institutionId,
      userId: `user_${Math.floor(Math.random() * 1000)}`,
      userName: names[i % names.length],
      userAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${names[i % names.length]}`,
      rating: 3 + Math.floor(Math.random() * 3),
      comment: [
        'Great institution with excellent faculty and facilities.',
        'Very good infrastructure and placement opportunities.',
        'The campus life is amazing and faculty is supportive.',
        'Well-maintained facilities but fees could be lower.',
        'Excellent academic environment and research opportunities.'
      ][i % 5],
      helpful: Math.floor(Math.random() * 50),
      verified: Math.random() > 0.3,
      status: 'published',
      createdAt: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000),
      updatedAt: new Date()
    });
  }

  return reviews;
}
