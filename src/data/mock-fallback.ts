/**
 * Comprehensive Mock Data Fallback System
 * 
 * Provides complete mock data for all application scenarios
 * when API is unavailable or feature flags enable mock mode
 */

import { InstitutionDocument, ReviewDocument, CategoryDocument, CityDocument } from '@/types/api';

// ==================== BLOGS MOCK DATA ====================

export interface BlogPost {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: {
    name: string;
    avatar: string;
  };
  image: string;
  publishedAt: Date;
  readTime: number;
  tags: string[];
  views: number;
  featured: boolean;
}

export const MOCK_BLOGS: BlogPost[] = [
  {
    _id: 'blog_001',
    slug: 'top-10-engineering-colleges-india-2024',
    title: 'Top 10 Engineering Colleges in India 2024',
    excerpt: 'Discover the best engineering colleges in India based on NIRF rankings, placements, and student reviews.',
    content: 'Engineering education in India has evolved significantly...',
    category: 'Engineering',
    author: {
      name: 'Dr. Rajesh Kumar',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=RajeshKumar'
    },
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200&h=600&fit=crop',
    publishedAt: new Date('2024-01-15'),
    readTime: 8,
    tags: ['Engineering', 'Rankings', 'Higher Education'],
    views: 15420,
    featured: true
  },
  {
    _id: 'blog_002',
    slug: 'cbse-vs-icse-which-board-better',
    title: 'CBSE vs ICSE: Which Board is Better for Your Child?',
    excerpt: 'A comprehensive comparison of CBSE and ICSE boards to help parents make an informed decision.',
    content: 'Choosing the right education board is crucial for your child...',
    category: 'School Education',
    author: {
      name: 'Priya Sharma',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PriyaSharma'
    },
    image: 'https://images.unsplash.com/photo-1588072432836-e10032774350?w=1200&h=600&fit=crop',
    publishedAt: new Date('2024-02-20'),
    readTime: 6,
    tags: ['CBSE', 'ICSE', 'School Board'],
    views: 9850,
    featured: true
  },
  {
    _id: 'blog_003',
    slug: 'study-abroad-guide-complete-process',
    title: 'Complete Guide to Studying Abroad: From Applications to Visa',
    excerpt: 'Everything you need to know about studying abroad, including applications, tests, and visa processes.',
    content: 'Studying abroad is a life-changing experience...',
    category: 'Study Abroad',
    author: {
      name: 'Amit Patel',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AmitPatel'
    },
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&h=600&fit=crop',
    publishedAt: new Date('2024-03-10'),
    readTime: 12,
    tags: ['Study Abroad', 'Visa', 'IELTS', 'TOEFL'],
    views: 12300,
    featured: true
  },
  {
    _id: 'blog_004',
    slug: 'mba-or-mtech-career-path-guide',
    title: 'MBA or M.Tech? Choosing Your Career Path After Engineering',
    excerpt: 'A detailed guide to help engineering graduates decide between MBA and M.Tech.',
    content: 'After completing B.Tech, many students face the dilemma...',
    category: 'Career Guidance',
    author: {
      name: 'Sneha Reddy',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=SnehaReddy'
    },
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&h=600&fit=crop',
    publishedAt: new Date('2024-04-05'),
    readTime: 10,
    tags: ['MBA', 'M.Tech', 'Career', 'Postgraduate'],
    views: 8650,
    featured: false
  },
  {
    _id: 'blog_005',
    slug: 'medical-entrance-exam-preparation-tips',
    title: 'NEET Preparation Tips: How to Crack Medical Entrance Exams',
    excerpt: 'Expert tips and strategies for NEET and other medical entrance exam preparation.',
    content: 'Medical entrance exams require dedicated preparation...',
    category: 'Medical Education',
    author: {
      name: 'Dr. Ananya Iyer',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AnanyaIyer'
    },
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&h=600&fit=crop',
    publishedAt: new Date('2024-05-12'),
    readTime: 9,
    tags: ['NEET', 'Medical', 'Entrance Exam'],
    views: 11200,
    featured: false
  }
];

// ==================== FAQs MOCK DATA ====================

export interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  helpful: number;
  notHelpful: number;
  order: number;
}

export const MOCK_FAQS: FAQ[] = [
  {
    _id: 'faq_001',
    question: 'How do I search for institutions on EduFinder?',
    answer: 'You can search by institution name, city, course, or education level using the search bar on our homepage. Use filters to narrow down results by fees, accreditation, facilities, and more.',
    category: 'General',
    helpful: 245,
    notHelpful: 12,
    order: 1
  },
  {
    _id: 'faq_002',
    question: 'Are the institution details verified?',
    answer: 'We verify institutions through official sources and direct contact. Look for the "Verified" badge on institution profiles. We continuously update information to ensure accuracy.',
    category: 'General',
    helpful: 189,
    notHelpful: 8,
    order: 2
  },
  {
    _id: 'faq_003',
    question: 'How can I compare multiple institutions?',
    answer: 'Click the "Compare" button on any institution card to add it to your comparison list. You can compare up to 4 institutions side-by-side based on fees, courses, facilities, and ratings.',
    category: 'Features',
    helpful: 312,
    notHelpful: 5,
    order: 3
  },
  {
    _id: 'faq_004',
    question: 'What is the difference between CBSE and ICSE?',
    answer: 'CBSE (Central Board of Secondary Education) focuses on science and math with a national curriculum. ICSE (Indian Certificate of Secondary Education) offers more comprehensive English and detailed subjects. CBSE is better for competitive exams, while ICSE provides broader knowledge.',
    category: 'Education',
    helpful: 567,
    notHelpful: 23,
    order: 4
  },
  {
    _id: 'faq_005',
    question: 'How do I apply to study abroad?',
    answer: 'Research universities, prepare for standardized tests (IELTS/TOEFL/GRE), gather documents (transcripts, SOP, LOR), apply online, secure admission, and apply for a student visa. Start 12-18 months before your intended start date.',
    category: 'Study Abroad',
    helpful: 423,
    notHelpful: 18,
    order: 5
  },
  {
    _id: 'faq_006',
    question: 'What are the eligibility criteria for MBA admission?',
    answer: 'Most MBA programs require a bachelor\'s degree (any field), valid entrance exam scores (CAT/MAT/GMAT), work experience (for executive MBA), and English proficiency. Specific requirements vary by institution.',
    category: 'Admissions',
    helpful: 298,
    notHelpful: 14,
    order: 6
  },
  {
    _id: 'faq_007',
    question: 'How can institutions register on EduFinder?',
    answer: 'Click "Add Institution" in the menu, fill out the registration form with official details, submit verification documents, and our team will review within 2-3 business days. Verified institutions get premium features.',
    category: 'Institutions',
    helpful: 156,
    notHelpful: 7,
    order: 7
  },
  {
    _id: 'faq_008',
    question: 'What is NAAC accreditation?',
    answer: 'NAAC (National Assessment and Accreditation Council) assesses and accredits higher education institutions in India. Grades range from A++ (highest) to C. Accreditation ensures quality education and is important for recognition.',
    category: 'Education',
    helpful: 401,
    notHelpful: 11,
    order: 8
  },
  {
    _id: 'faq_009',
    question: 'Can I get scholarships for studying abroad?',
    answer: 'Yes! Many universities offer merit-based and need-based scholarships. Additionally, check government scholarships, private foundations, and country-specific programs. Apply early and maintain good academic records.',
    category: 'Study Abroad',
    helpful: 512,
    notHelpful: 22,
    order: 9
  },
  {
    _id: 'faq_010',
    question: 'How do I write a review for an institution?',
    answer: 'Visit the institution\'s profile page, click "Write Review," provide your rating (1-5 stars), share your experience, and submit. Reviews are moderated for authenticity and published within 24 hours.',
    category: 'Features',
    helpful: 178,
    notHelpful: 6,
    order: 10
  }
];

// ==================== USERS MOCK DATA ====================

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'institution_admin' | 'user';
  avatar?: string;
  phone?: string;
  institutionId?: string;
  verified: boolean;
  createdAt: Date;
  lastLogin: Date;
}

export const MOCK_USERS: User[] = [
  {
    _id: 'user_001',
    name: 'Admin User',
    email: 'admin@edufinder.com',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AdminUser',
    phone: '+91-9876543210',
    verified: true,
    createdAt: new Date('2023-01-01'),
    lastLogin: new Date()
  },
  {
    _id: 'user_002',
    name: 'Rajesh Kumar',
    email: 'rajesh@iisc.ac.in',
    role: 'institution_admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=RajeshKumar',
    phone: '+91-9876543211',
    institutionId: '1',
    verified: true,
    createdAt: new Date('2023-06-15'),
    lastLogin: new Date()
  },
  {
    _id: 'user_003',
    name: 'Priya Sharma',
    email: 'priya.sharma@gmail.com',
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PriyaSharma',
    phone: '+91-9876543212',
    verified: true,
    createdAt: new Date('2024-01-10'),
    lastLogin: new Date()
  },
  {
    _id: 'user_004',
    name: 'Amit Patel',
    email: 'amit.patel@dps.in',
    role: 'institution_admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AmitPatel',
    phone: '+91-9876543213',
    institutionId: '2',
    verified: true,
    createdAt: new Date('2023-09-20'),
    lastLogin: new Date()
  },
  {
    _id: 'user_005',
    name: 'Sneha Reddy',
    email: 'sneha.reddy@outlook.com',
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=SnehaReddy',
    verified: false,
    createdAt: new Date('2024-03-05'),
    lastLogin: new Date()
  }
];

// ==================== LEADS MOCK DATA ====================

export interface Lead {
  _id: string;
  institutionId: string;
  institutionName: string;
  name: string;
  email: string;
  phone: string;
  course?: string;
  message?: string;
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  source: string;
  priority: 'low' | 'medium' | 'high';
  assignedTo?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const MOCK_LEADS: Lead[] = [
  {
    _id: 'lead_001',
    institutionId: '1',
    institutionName: 'Indian Institute of Science (IISc)',
    name: 'Rahul Verma',
    email: 'rahul.verma@gmail.com',
    phone: '+91-9876543220',
    course: 'M.Tech Computer Science',
    message: 'Interested in M.Tech admission for 2024',
    status: 'new',
    source: 'Website',
    priority: 'high',
    createdAt: new Date('2024-06-20'),
    updatedAt: new Date('2024-06-20')
  },
  {
    _id: 'lead_002',
    institutionId: '2',
    institutionName: 'Delhi Public School',
    name: 'Kavya Nair',
    email: 'kavya.nair@yahoo.com',
    phone: '+91-9876543221',
    course: 'Class 1 Admission',
    message: 'Looking for admission in class 1 for my daughter',
    status: 'contacted',
    source: 'Google Search',
    priority: 'medium',
    assignedTo: 'user_004',
    notes: 'Parent wants to visit campus next week',
    createdAt: new Date('2024-06-18'),
    updatedAt: new Date('2024-06-19')
  },
  {
    _id: 'lead_003',
    institutionId: '3',
    institutionName: 'Harvard University',
    name: 'Arjun Mehta',
    email: 'arjun.mehta@gmail.com',
    phone: '+91-9876543222',
    course: 'MBA',
    message: 'Want information about MBA program and scholarships',
    status: 'qualified',
    source: 'Facebook Ad',
    priority: 'high',
    assignedTo: 'user_002',
    notes: 'Has GMAT score 720, strong profile',
    createdAt: new Date('2024-06-15'),
    updatedAt: new Date('2024-06-17')
  },
  {
    _id: 'lead_004',
    institutionId: '4',
    institutionName: 'National Institute of Technology (NIT)',
    name: 'Divya Krishnan',
    email: 'divya.k@gmail.com',
    phone: '+91-9876543223',
    course: 'B.Tech Mechanical Engineering',
    message: 'JEE Advanced qualified, seeking admission details',
    status: 'converted',
    source: 'Direct',
    priority: 'high',
    assignedTo: 'user_002',
    notes: 'Admission completed',
    createdAt: new Date('2024-05-10'),
    updatedAt: new Date('2024-06-01')
  },
  {
    _id: 'lead_005',
    institutionId: '5',
    institutionName: 'Christ University',
    name: 'Rohan Gupta',
    email: 'rohan.gupta@hotmail.com',
    phone: '+91-9876543224',
    course: 'BBA',
    status: 'lost',
    source: 'Instagram',
    priority: 'low',
    notes: 'Joined competitor institution',
    createdAt: new Date('2024-04-20'),
    updatedAt: new Date('2024-05-15')
  }
];

// ==================== ANALYTICS MOCK DATA ====================

export interface AnalyticsData {
  totalInstitutions: number;
  totalUsers: number;
  totalReviews: number;
  totalLeads: number;
  totalViews: number;
  institutionsByCategory: Array<{ category: string; count: number }>;
  institutionsByCity: Array<{ city: string; count: number }>;
  recentActivity: Array<{
    type: 'view' | 'search' | 'lead' | 'review';
    timestamp: Date;
    details: string;
  }>;
  topInstitutions: Array<{
    id: string;
    name: string;
    views: number;
    leads: number;
    rating: number;
  }>;
}

export const MOCK_ANALYTICS: AnalyticsData = {
  totalInstitutions: 156,
  totalUsers: 12450,
  totalReviews: 8923,
  totalLeads: 3421,
  totalViews: 245678,
  institutionsByCategory: [
    { category: 'School', count: 45 },
    { category: 'College', count: 38 },
    { category: 'University', count: 28 },
    { category: 'Professional', count: 25 },
    { category: 'Foreign', count: 15 },
    { category: 'Online', count: 5 }
  ],
  institutionsByCity: [
    { city: 'Bangalore', count: 32 },
    { city: 'Delhi', count: 28 },
    { city: 'Mumbai', count: 24 },
    { city: 'Chennai', count: 18 },
    { city: 'Pune', count: 16 },
    { city: 'Hyderabad', count: 14 }
  ],
  recentActivity: [
    {
      type: 'lead',
      timestamp: new Date(),
      details: 'New lead for IISc - Rahul Verma interested in M.Tech'
    },
    {
      type: 'review',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      details: 'New 5-star review for Delhi Public School'
    },
    {
      type: 'search',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      details: 'User searched for "Engineering colleges in Bangalore"'
    },
    {
      type: 'view',
      timestamp: new Date(Date.now() - 1000 * 60 * 90),
      details: 'Harvard University profile viewed 45 times today'
    }
  ],
  topInstitutions: [
    { id: '1', name: 'Indian Institute of Science', views: 15420, leads: 234, rating: 4.9 },
    { id: '3', name: 'Harvard University', views: 12890, leads: 189, rating: 5.0 },
    { id: '2', name: 'Delhi Public School', views: 9850, leads: 156, rating: 4.5 },
    { id: '4', name: 'NIT Trichy', views: 8760, leads: 142, rating: 4.7 },
    { id: '5', name: 'Christ University', views: 7650, leads: 128, rating: 4.6 }
  ]
};

// ==================== COURSES MOCK DATA ====================

export interface Course {
  _id: string;
  institutionId: string;
  name: string;
  stream?: string;
  level: 'UG' | 'PG' | 'Diploma' | 'Certificate' | 'PhD';
  duration: string;
  fees: {
    amount: number;
    currency: string;
    period: 'Total' | 'Yearly' | 'Semester';
  };
  eligibility: string[];
  seats: number;
  mode: 'Full-time' | 'Part-time' | 'Online' | 'Distance';
  description: string;
}

export const MOCK_COURSES: Course[] = [
  {
    _id: 'course_001',
    institutionId: '1',
    name: 'M.Tech in Computer Science',
    stream: 'Computer Science',
    level: 'PG',
    duration: '2 Years',
    fees: { amount: 50000, currency: 'INR', period: 'Yearly' },
    eligibility: ['B.Tech/B.E in relevant field', 'GATE qualified', 'Minimum 60% marks'],
    seats: 120,
    mode: 'Full-time',
    description: 'Advanced program in Computer Science with focus on research and innovation'
  },
  {
    _id: 'course_002',
    institutionId: '1',
    name: 'PhD in Physics',
    stream: 'Physics',
    level: 'PhD',
    duration: '3-5 Years',
    fees: { amount: 20000, currency: 'INR', period: 'Yearly' },
    eligibility: ['M.Sc/M.Tech in relevant field', 'Entrance test', 'Research proposal'],
    seats: 30,
    mode: 'Full-time',
    description: 'Doctoral program in Physics with world-class research facilities'
  },
  {
    _id: 'course_003',
    institutionId: '4',
    name: 'B.Tech in Mechanical Engineering',
    stream: 'Mechanical Engineering',
    level: 'UG',
    duration: '4 Years',
    fees: { amount: 125000, currency: 'INR', period: 'Semester' },
    eligibility: ['12th pass with Physics, Chemistry, Maths', 'JEE Main qualified'],
    seats: 180,
    mode: 'Full-time',
    description: 'Comprehensive undergraduate program in Mechanical Engineering'
  },
  {
    _id: 'course_004',
    institutionId: '5',
    name: 'MBA in Business Analytics',
    stream: 'Management',
    level: 'PG',
    duration: '2 Years',
    fees: { amount: 300000, currency: 'INR', period: 'Yearly' },
    eligibility: ['Bachelor degree in any field', 'CAT/MAT/XAT score', 'Work experience preferred'],
    seats: 60,
    mode: 'Full-time',
    description: 'Specialized MBA program focusing on Data Analytics and Business Intelligence'
  },
  {
    _id: 'course_005',
    institutionId: '3',
    name: 'MBA',
    stream: 'Business Administration',
    level: 'PG',
    duration: '2 Years',
    fees: { amount: 75000, currency: 'USD', period: 'Yearly' },
    eligibility: ['Bachelor degree', 'GMAT score', 'Work experience', 'TOEFL/IELTS'],
    seats: 900,
    mode: 'Full-time',
    description: 'World-renowned MBA program at Harvard Business School'
  }
];

// ==================== SUBSCRIPTION PLANS MOCK DATA ====================

export interface SubscriptionPlan {
  _id: string;
  name: string;
  price: number;
  duration: number; // in months
  features: string[];
  recommended: boolean;
}

export const MOCK_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    _id: 'plan_001',
    name: 'Basic',
    price: 0,
    duration: 12,
    features: [
      'Basic institution listing',
      'Up to 10 leads per month',
      'Basic analytics',
      'Email support'
    ],
    recommended: false
  },
  {
    _id: 'plan_002',
    name: 'Professional',
    price: 9999,
    duration: 12,
    features: [
      'Featured institution listing',
      'Unlimited leads',
      'Advanced analytics',
      'Priority support',
      'Social media promotion',
      'Custom branding'
    ],
    recommended: true
  },
  {
    _id: 'plan_003',
    name: 'Enterprise',
    price: 29999,
    duration: 12,
    features: [
      'Premium placement',
      'Unlimited leads',
      'Real-time analytics',
      '24/7 dedicated support',
      'Multi-location support',
      'API access',
      'Custom integrations',
      'Marketing campaigns'
    ],
    recommended: false
  }
];

// ==================== CONTACT MESSAGES MOCK DATA ====================

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  updatedAt: Date;
}

export const MOCK_CONTACT_MESSAGES: ContactMessage[] = [
  {
    _id: 'contact_001',
    name: 'Ananya Iyer',
    email: 'ananya.iyer@gmail.com',
    phone: '+91-9876543230',
    subject: 'Institution Verification Issue',
    message: 'My institution verification is pending for 2 weeks. Please expedite.',
    status: 'in_progress',
    priority: 'high',
    createdAt: new Date('2024-06-18'),
    updatedAt: new Date('2024-06-19')
  },
  {
    _id: 'contact_002',
    name: 'Karthik Menon',
    email: 'karthik.m@outlook.com',
    subject: 'Advertising Opportunities',
    message: 'Interested in advertising options for our coaching institute.',
    status: 'new',
    priority: 'medium',
    createdAt: new Date('2024-06-20'),
    updatedAt: new Date('2024-06-20')
  },
  {
    _id: 'contact_003',
    name: 'Meera Pillai',
    email: 'meera.pillai@yahoo.com',
    phone: '+91-9876543231',
    subject: 'Technical Issue - Login Problem',
    message: 'Cannot login to my account. Getting error message.',
    status: 'resolved',
    priority: 'high',
    createdAt: new Date('2024-06-15'),
    updatedAt: new Date('2024-06-16')
  }
];

// ==================== EXPORT ALL MOCK DATA ====================

export const MockDataFallback = {
  blogs: MOCK_BLOGS,
  faqs: MOCK_FAQS,
  users: MOCK_USERS,
  leads: MOCK_LEADS,
  analytics: MOCK_ANALYTICS,
  courses: MOCK_COURSES,
  subscriptionPlans: MOCK_SUBSCRIPTION_PLANS,
  contactMessages: MOCK_CONTACT_MESSAGES
};
