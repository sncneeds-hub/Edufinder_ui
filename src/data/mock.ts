export interface Institution {
  id: string;
  name: string;
  category: "School" | "College" | "University" | "Professional" | "Foreign";
  location: {
    city: string;
    state: string;
    country: string;
    address: string;
  };
  type: "Public" | "Private" | "Deemed" | "International";
  rating: number;
  reviewCount: number;
  logo: string;
  image: string;
  courses: string[];
  fees: {
    min: number;
    max: number;
    currency: string;
    period: "Yearly" | "Semester" | "Total";
  };
  facilities: string[];
  accreditation: string[];
  description: string;
  isFeatured?: boolean;
  ranking?: number;
  testRequirements?: {
    ielts?: number;
    toefl?: number;
    gre?: boolean;
  };
  visaInfo?: string;
}

export const CATEGORIES = [
  {
    id: "schools",
    title: "Schools (KG-12)",
    description: "Find the best CBSE, ICSE, and International schools.",
    icon: "School",
    color: "bg-blue-100 text-blue-600",
  },
  {
    id: "colleges",
    title: "Colleges",
    description: "Discover top PU and Degree colleges near you.",
    icon: "Building2",
    color: "bg-green-100 text-green-600",
  },
  {
    id: "universities",
    title: "Universities",
    description: "Explore leading universities for higher education.",
    icon: "GraduationCap",
    color: "bg-purple-100 text-purple-600",
  },
  {
    id: "professional",
    title: "Professional",
    description: "Engineering, Medical, MBA, and Law courses.",
    icon: "Briefcase",
    color: "bg-orange-100 text-orange-600",
  },
  {
    id: "foreign",
    title: "Study Abroad",
    description: "Top foreign universities and visa guidance.",
    icon: "Globe",
    color: "bg-teal-100 text-teal-600",
  },
  {
    id: "online",
    title: "Online Learning",
    description: "Distance education and skill certifications.",
    icon: "Laptop",
    color: "bg-indigo-100 text-indigo-600",
  },
];

export const MOCK_INSTITUTIONS: Institution[] = [
  {
    id: "1",
    name: "Indian Institute of Science (IISc)",
    category: "University",
    location: {
      city: "Bangalore",
      state: "Karnataka",
      country: "India",
      address: "CV Raman Road, Bangalore",
    },
    type: "Public",
    rating: 4.9,
    reviewCount: 1250,
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/3/3b/Indian_Institute_of_Science_logo.svg/1200px-Indian_Institute_of_Science_logo.svg.png",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    courses: ["B.Sc (Research)", "M.Tech", "PhD"],
    fees: {
      min: 20000,
      max: 50000,
      currency: "INR",
      period: "Yearly",
    },
    facilities: ["Hostel", "Library", "Labs", "Sports Complex", "Research Center"],
    accreditation: ["NAAC A++", "NIRF Rank 1"],
    description: "India's premier institute for advanced scientific and technological research and education.",
    isFeatured: true,
  },
  {
    id: "2",
    name: "Delhi Public School",
    category: "School",
    location: {
      city: "Bangalore",
      state: "Karnataka",
      country: "India",
      address: "Kanakapura Road, Bangalore",
    },
    type: "Private",
    rating: 4.5,
    reviewCount: 850,
    logo: "https://upload.wikimedia.org/wikipedia/en/2/2a/Delhi_Public_School_Society_Logo.svg",
    image: "https://images.unsplash.com/photo-1588072432836-e10032774350?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    courses: ["Nursery - Class 12", "CBSE"],
    fees: {
      min: 100000,
      max: 180000,
      currency: "INR",
      period: "Yearly",
    },
    facilities: ["Smart Classrooms", "Swimming Pool", "Transport", "Playground"],
    accreditation: ["CBSE Affiliated"],
    description: "A leading CBSE school focusing on holistic development and academic excellence.",
    isFeatured: true,
  },
  {
    id: "3",
    name: "Harvard University",
    category: "Foreign",
    location: {
      city: "Cambridge",
      state: "Massachusetts",
      country: "USA",
      address: "Cambridge, MA",
    },
    type: "Private",
    rating: 5.0,
    reviewCount: 5000,
    logo: "https://upload.wikimedia.org/wikipedia/en/2/29/Harvard_shield_wreath.svg",
    image: "https://images.unsplash.com/photo-1559135197-8a45ea74d367?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    courses: ["MBA", "Law", "Computer Science", "Medicine"],
    fees: {
      min: 55000,
      max: 85000,
      currency: "USD",
      period: "Yearly",
    },
    facilities: ["World-class Libraries", "Laboratories", "Dorms", "Museums"],
    accreditation: ["Ivy League"],
    description: "The oldest institution of higher learning in the United States.",
    isFeatured: true,
    ranking: 1,
    testRequirements: { ielts: 7.5, toefl: 100, gre: true },
    visaInfo: "F-1 Student Visa required",
  },
  {
    id: "6",
    name: "University of Toronto",
    category: "Foreign",
    location: {
      city: "Toronto",
      state: "Ontario",
      country: "Canada",
      address: "27 King's College Cir, Toronto",
    },
    type: "Public",
    rating: 4.8,
    reviewCount: 3200,
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/0/04/Utoronto_logo.svg/1200px-Utoronto_logo.svg.png",
    image: "https://images.unsplash.com/photo-1517935706615-2717063c2225?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    courses: ["Computer Science", "Engineering", "Commerce"],
    fees: {
      min: 45000,
      max: 65000,
      currency: "CAD",
      period: "Yearly",
    },
    facilities: ["Research Labs", "Extensive Libraries", "Athletic Centre"],
    accreditation: ["Top 30 Global Ranking"],
    description: "Canada's leading institution of learning, discovery and knowledge creation.",
    ranking: 21,
    testRequirements: { ielts: 7.0, toefl: 93 },
    visaInfo: "Study Permit required",
  },
  {
    id: "7",
    name: "National University of Singapore (NUS)",
    category: "Foreign",
    location: {
      city: "Singapore",
      state: "Singapore",
      country: "Singapore",
      address: "21 Lower Kent Ridge Rd",
    },
    type: "Public",
    rating: 4.9,
    reviewCount: 2800,
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/b/b9/NUS_logo_full-vertical.svg/1200px-NUS_logo_full-vertical.svg.png",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    courses: ["Engineering", "Computing", "Business"],
    fees: {
      min: 30000,
      max: 50000,
      currency: "SGD",
      period: "Yearly",
    },
    facilities: ["High-tech Labs", "Modern Dorms", "Sports Facilities"],
    accreditation: ["AACSB", "EQUIS"],
    description: "A leading global university centered in Asia, NUS is Singapore's flagship university.",
    ranking: 8,
    testRequirements: { ielts: 6.5, toefl: 92 },
    visaInfo: "Student's Pass required",
  },
  {
    id: "8",
    name: "University of Melbourne",
    category: "Foreign",
    location: {
      city: "Melbourne",
      state: "Victoria",
      country: "Australia",
      address: "Parkville VIC 3010",
    },
    type: "Public",
    rating: 4.7,
    reviewCount: 2100,
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/3/36/University_of_Melbourne_Logo.svg/1200px-University_of_Melbourne_Logo.svg.png",
    image: "https://images.unsplash.com/photo-1523482580638-01c6906a26d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    courses: ["Law", "Medicine", "Arts", "Engineering"],
    fees: {
      min: 35000,
      max: 55000,
      currency: "AUD",
      period: "Yearly",
    },
    facilities: ["Historic Campus", "Modern Labs", "Student Union"],
    accreditation: ["Group of Eight"],
    description: "Australia's number one university, ranked among the best in the world.",
    ranking: 14,
    testRequirements: { ielts: 6.5, toefl: 79 },
    visaInfo: "Student Visa (subclass 500) required",
  },
  {
    id: "9",
    name: "Technical University of Munich (TUM)",
    category: "Foreign",
    location: {
      city: "Munich",
      state: "Bavaria",
      country: "Germany",
      address: "Arcisstraße 21, 80333 München",
    },
    type: "Public",
    rating: 4.8,
    reviewCount: 1900,
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/TU_München_Logo.svg/1200px-TU_München_Logo.svg.png",
    image: "https://images.unsplash.com/photo-1467269204594-9661b133dd2b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    courses: ["Informatics", "Mechanical Engineering", "Physics"],
    fees: {
      min: 0,
      max: 3000,
      currency: "EUR",
      period: "Semester",
    },
    facilities: ["Advanced Research Centers", "Libraries", "Innovation Hub"],
    accreditation: ["Excellence University"],
    description: "One of Europe's top universities, TUM is committed to excellence in research and teaching.",
    ranking: 37,
    testRequirements: { ielts: 6.5, toefl: 88 },
    visaInfo: "Schengen Student Visa required",
  },
  {
    id: "10",
    name: "University of Oxford",
    category: "Foreign",
    location: {
      city: "Oxford",
      state: "Oxfordshire",
      country: "UK",
      address: "Oxford OX1 2JD",
    },
    type: "Public",
    rating: 5.0,
    reviewCount: 4500,
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/f/ff/Oxford_University_Coat_of_Arms.svg/1200px-Oxford_University_Coat_of_Arms.svg.png",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    courses: ["Philosophy", "History", "Physics", "Law"],
    fees: {
      min: 30000,
      max: 50000,
      currency: "GBP",
      period: "Yearly",
    },
    facilities: ["Bodleian Library", "Ashmolean Museum", "Historic Colleges"],
    accreditation: ["Russell Group"],
    description: "The oldest university in the English-speaking world.",
    ranking: 3,
    testRequirements: { ielts: 7.5, toefl: 110 },
    visaInfo: "Student Route Visa required",
  },
  {
    id: "4",
    name: "National Institute of Technology (NIT)",
    category: "College",
    location: {
      city: "Trichy",
      state: "Tamil Nadu",
      country: "India",
      address: "Tanjore Main Road, Tiruchirappalli",
    },
    type: "Public",
    rating: 4.7,
    reviewCount: 980,
    logo: "https://upload.wikimedia.org/wikipedia/en/c/cc/NIT_Trichy_Logo.png",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    courses: ["B.Tech", "M.Tech", "MBA", "MCA"],
    fees: {
      min: 125000,
      max: 150000,
      currency: "INR",
      period: "Semester",
    },
    facilities: ["Hostel", "Computer Center", "Library", "Sports"],
    accreditation: ["NIRF Rank 9"],
    description: "One of the top engineering colleges in India offering various undergraduate and postgraduate programs.",
    isFeatured: false,
  },
  {
    id: "5",
    name: "Christ University",
    category: "University",
    location: {
      city: "Bangalore",
      state: "Karnataka",
      country: "India",
      address: "Hosur Road, Bangalore",
    },
    type: "Private",
    rating: 4.6,
    reviewCount: 1500,
    logo: "https://upload.wikimedia.org/wikipedia/en/a/a8/Christ_University_logo.png",
    image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    courses: ["BBA", "B.Com", "BCA", "MBA", "Law"],
    fees: {
      min: 50000,
      max: 300000,
      currency: "INR",
      period: "Yearly",
    },
    facilities: ["Auditorium", "Libraries", "Gym", "Food Court"],
    accreditation: ["NAAC A Grade"],
    description: "A deemed-to-be university known for its vibrant campus life and academic rigor.",
    isFeatured: true,
  }
];

export const POPULAR_CITIES = [
  { name: "Bangalore", state: "Karnataka", image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
  { name: "Delhi", state: "Delhi", image: "https://images.unsplash.com/photo-1587474265402-9e63a74c0255?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
  { name: "Mumbai", state: "Maharashtra", image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
  { name: "Chennai", state: "Tamil Nadu", image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
  { name: "Pune", state: "Maharashtra", image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }, // reusing placeholder
  { name: "Hyderabad", state: "Telangana", image: "https://images.unsplash.com/photo-1626279624536-1c054238713d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
];
