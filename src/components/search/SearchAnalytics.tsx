import { useState, useEffect } from 'react';
import { TrendingUp, MapPin, BookOpen, Users, Eye } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface TrendingItem {
  id: string;
  name: string;
  count: number;
  change: number; // percentage change
  category?: string;
}

interface SearchAnalyticsProps {
  onTrendingClick?: (item: TrendingItem) => void;
}

export function SearchAnalytics({ onTrendingClick }: SearchAnalyticsProps) {
  const [trendingInstitutions, setTrendingInstitutions] = useState<TrendingItem[]>([]);
  const [trendingCities, setTrendingCities] = useState<TrendingItem[]>([]);
  const [trendingCourses, setTrendingCourses] = useState<TrendingItem[]>([]);
  const [searchStats, setSearchStats] = useState({
    totalSearches: 0,
    uniqueUsers: 0,
    avgResultsPerSearch: 0
  });

  useEffect(() => {
    loadSearchAnalytics();
  }, []);

  const loadSearchAnalytics = async () => {
    try {
      // Get API base URL from env or default
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      // Fetch trending data from API
      const [institutionsRes, citiesRes, coursesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/analytics/trending?limit=5&metric=combined`),
        fetch(`${API_BASE_URL}/analytics/trending-cities?limit=5`),
        fetch(`${API_BASE_URL}/analytics/trending-courses?limit=5`)
      ]);

      if (institutionsRes.ok && citiesRes.ok && coursesRes.ok) {
        const [institutionsData, citiesData, coursesData] = await Promise.all([
          institutionsRes.json(),
          citiesRes.json(),
          coursesRes.json()
        ]);

        // Transform institutions data
        const institutions = institutionsData.data.map((inst: any) => ({
          id: inst._id || inst.slug || inst.name,
          name: inst.name,
          count: inst.stats?.views || inst.metrics?.views || 0,
          change: inst.change || 0,
          category: inst.category
        }));

        // Cities data is already formatted
        const cities = citiesData.data || [];
        
        // Courses data is already formatted
        const courses = coursesData.data || [];

        setTrendingInstitutions(institutions);
        setTrendingCities(cities);
        setTrendingCourses(courses);

        // Calculate aggregate stats
        const totalViews = institutions.reduce((sum: number, inst: any) => sum + inst.count, 0);
        const totalCitySearches = cities.reduce((sum: number, city: any) => sum + city.count, 0);
        const totalCourseSearches = courses.reduce((sum: number, course: any) => sum + course.count, 0);
        
        setSearchStats({
          totalSearches: totalViews + totalCitySearches + totalCourseSearches,
          uniqueUsers: Math.floor((totalViews + totalCitySearches + totalCourseSearches) * 0.35), // Estimate unique users
          avgResultsPerSearch: 23.4 // This would need separate tracking
        });
      } else {
        // Fallback to mock data if API fails
        initializeMockData();
      }
    } catch (error) {
      console.error('Error loading trending analytics:', error);
      initializeMockData();
    }
  };

  const initializeMockData = () => {
    // Mock trending data
    setTrendingInstitutions([
      { id: '1', name: 'IIT Delhi', count: 1250, change: 15.3, category: 'Engineering' },
      { id: '2', name: 'AIIMS Delhi', count: 980, change: 8.7, category: 'Medical' },
      { id: '3', name: 'IIM Ahmedabad', count: 856, change: 22.1, category: 'Management' },
      { id: '4', name: 'DU North Campus', count: 745, change: -5.2, category: 'University' },
      { id: '5', name: 'BITS Pilani', count: 632, change: 12.8, category: 'Engineering' }
    ]);

    setTrendingCities([
      { id: '1', name: 'Mumbai', count: 2340, change: 18.5 },
      { id: '2', name: 'Delhi', count: 2156, change: 12.3 },
      { id: '3', name: 'Bangalore', count: 1987, change: 25.7 },
      { id: '4', name: 'Pune', count: 1654, change: 8.9 },
      { id: '5', name: 'Hyderabad', count: 1432, change: 15.2 }
    ]);

    setTrendingCourses([
      { id: '1', name: 'B.Tech Computer Science', count: 3450, change: 28.3 },
      { id: '2', name: 'MBA', count: 2876, change: 15.6 },
      { id: '3', name: 'MBBS', count: 2543, change: 19.8 },
      { id: '4', name: 'B.Com', count: 1987, change: 5.4 },
      { id: '5', name: 'BCA', count: 1765, change: 32.1 }
    ]);

    setSearchStats({
      totalSearches: 45678,
      uniqueUsers: 12345,
      avgResultsPerSearch: 23.4
    });
  };

  const renderTrendingList = (items: TrendingItem[], icon: React.ReactNode, title: string) => (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          {icon}
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription className="text-xs">Most searched this week</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.map((item, index) => (
          <button
            key={item.id}
            onClick={() => onTrendingClick?.(item)}
            className="w-full text-left p-2 rounded-md hover:bg-muted transition-colors group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <span className="text-lg font-bold text-muted-foreground w-6">
                  {index + 1}
                </span>
                <div className="flex-1">
                  <div className="font-medium group-hover:text-primary transition-colors">
                    {item.name}
                  </div>
                  {item.category && (
                    <div className="text-xs text-muted-foreground">{item.category}</div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-medium">{item.count.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">searches</div>
                </div>
                <Badge
                  variant={item.change > 0 ? 'default' : 'secondary'}
                  className={cn(
                    'font-mono text-xs',
                    item.change > 0 ? 'bg-green-100 text-green-700 hover:bg-green-100' : 'bg-red-100 text-red-700 hover:bg-red-100'
                  )}
                >
                  {item.change > 0 ? '+' : ''}{item.change.toFixed(1)}%
                </Badge>
              </div>
            </div>
          </button>
        ))}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Eye className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {searchStats.totalSearches.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Total Searches</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {searchStats.uniqueUsers.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Unique Searchers</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {searchStats.avgResultsPerSearch.toFixed(1)}
                </div>
                <div className="text-sm text-muted-foreground">Avg Results</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trending Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {renderTrendingList(
          trendingInstitutions,
          <TrendingUp className="h-5 w-5 text-primary" />,
          'Trending Institutions'
        )}
        
        {renderTrendingList(
          trendingCities,
          <MapPin className="h-5 w-5 text-blue-600" />,
          'Trending Cities'
        )}
        
        {renderTrendingList(
          trendingCourses,
          <BookOpen className="h-5 w-5 text-green-600" />,
          'Trending Courses'
        )}
      </div>
    </div>
  );
}
