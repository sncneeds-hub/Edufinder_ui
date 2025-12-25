// Demo page showcasing the new MongoDB-aligned API
import { useState, useEffect } from 'react';
import { ApiService } from '@/lib/api-service';
import { mongoAdapter } from '@/lib/api-adapter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Search, TrendingUp, Database, FileJson } from 'lucide-react';
import type { InstitutionDocument } from '@/types/api';

export function ApiDemoPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">MongoDB API Demo</h1>
          <p className="text-muted-foreground">
            Explore the new MongoDB-aligned API layer with advanced querying capabilities
          </p>
        </div>

        <Tabs defaultValue="query" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="query">
              <Search className="w-4 h-4 mr-2" />
              Query
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <TrendingUp className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="details">
              <Database className="w-4 h-4 mr-2" />
              Details
            </TabsTrigger>
            <TabsTrigger value="json">
              <FileJson className="w-4 h-4 mr-2" />
              Raw JSON
            </TabsTrigger>
          </TabsList>

          <TabsContent value="query">
            <QueryDemo />
          </TabsContent>

          <TabsContent value="analytics">
            <AnalyticsDemo />
          </TabsContent>

          <TabsContent value="details">
            <DetailsDemo />
          </TabsContent>

          <TabsContent value="json">
            <JsonDemo />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// Query Demo Tab
function QueryDemo() {
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [meta, setMeta] = useState<any>(null);
  
  const [filters, setFilters] = useState({
    category: '',
    city: '',
    minRating: '',
    search: ''
  });
  const [page, setPage] = useState(1);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const response = await ApiService.getInstitutions(
        {
          category: filters.category || undefined,
          city: filters.city || undefined,
          minRating: filters.minRating ? parseFloat(filters.minRating) : undefined,
          search: filters.search || undefined,
          isFeatured: true
        },
        {
          page,
          limit: 12,
          sortBy: 'rating',
          sortOrder: 'desc'
        }
      );

      if (response.success && response.data) {
        const converted = mongoAdapter.institutions(response.data.data);
        setInstitutions(converted);
        setMeta(response.data.meta);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, [page]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Filter Institutions</CardTitle>
          <CardDescription>Try different query combinations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Category</label>
              <Select value={filters.category} onValueChange={(v) => setFilters({...filters, category: v})}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="School">Schools</SelectItem>
                  <SelectItem value="College">Colleges</SelectItem>
                  <SelectItem value="University">Universities</SelectItem>
                  <SelectItem value="Professional">Professional</SelectItem>
                  <SelectItem value="Foreign">Foreign</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">City</label>
              <Input
                placeholder="e.g., Bangalore"
                value={filters.city}
                onChange={(e) => setFilters({...filters, city: e.target.value})}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Min Rating</label>
              <Select value={filters.minRating} onValueChange={(v) => setFilters({...filters, minRating: v})}>
                <SelectTrigger>
                  <SelectValue placeholder="Any" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any</SelectItem>
                  <SelectItem value="3.0">3.0+</SelectItem>
                  <SelectItem value="3.5">3.5+</SelectItem>
                  <SelectItem value="4.0">4.0+</SelectItem>
                  <SelectItem value="4.5">4.5+</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Search</label>
              <Input
                placeholder="Keywords..."
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
              />
            </div>
          </div>

          <Button onClick={() => { setPage(1); handleSearch(); }} disabled={loading} className="w-full">
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
            Search ({meta?.total || 0} results)
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {institutions.map((inst) => (
          <Card key={inst.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg line-clamp-1">{inst.name}</CardTitle>
                  <CardDescription className="line-clamp-1">
                    {inst.location.city}, {inst.location.state}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between">
                <Badge variant="outline">{inst.category}</Badge>
                <div className="text-sm font-medium">
                  ⭐ {inst.rating} ({inst.reviewCount})
                </div>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {inst.description}
              </p>
              <div className="text-sm font-medium text-primary">
                {inst.fees.currency} {inst.fees.min.toLocaleString()} - {inst.fees.max.toLocaleString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
          >
            Previous
          </Button>
          <div className="text-sm text-muted-foreground">
            Page {meta.page} of {meta.totalPages}
          </div>
          <Button
            variant="outline"
            disabled={!meta.hasMore}
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

// Analytics Demo Tab
function AnalyticsDemo() {
  const [categoryStats, setCategoryStats] = useState<Array<{category: string; count: number}>>([]);
  const [cityStats, setCityStats] = useState<Array<{city: string; count: number}>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [catResponse, cityResponse] = await Promise.all([
          ApiService.getStatsByCategory(),
          ApiService.getStatsByCity(10)
        ]);

        if (catResponse.success && catResponse.data) {
          setCategoryStats(catResponse.data);
        }

        if (cityResponse.success && cityResponse.data) {
          setCityStats(cityResponse.data);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Institutions by Category</CardTitle>
          <CardDescription>Distribution across categories</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {categoryStats.map(stat => (
              <div key={stat.category} className="flex items-center justify-between">
                <span className="font-medium">{stat.category}</span>
                <Badge variant="secondary">{stat.count}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Cities</CardTitle>
          <CardDescription>Most institutions by location</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {cityStats.map((stat, i) => (
              <div key={stat.city} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">#{i + 1}</span>
                  <span className="font-medium">{stat.city}</span>
                </div>
                <Badge variant="secondary">{stat.count}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Details Demo Tab
function DetailsDemo() {
  const [institution, setInstitution] = useState<InstitutionDocument | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchRandom = async () => {
    setLoading(true);
    try {
      const response = await ApiService.getInstitutions(
        { isFeatured: true },
        { limit: 1, page: Math.floor(Math.random() * 10) + 1 }
      );

      if (response.success && response.data && response.data.data.length > 0) {
        setInstitution(response.data.data[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRandom();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!institution) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-2xl">{institution.name}</CardTitle>
            <CardDescription>
              {institution.location.city}, {institution.location.state}, {institution.location.country}
            </CardDescription>
          </div>
          <Button variant="outline" onClick={fetchRandom}>
            Load Random
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div className="text-sm text-muted-foreground">Category</div>
            <div className="font-medium">{institution.category}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Type</div>
            <div className="font-medium">{institution.type}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Rating</div>
            <div className="font-medium">⭐ {institution.rating}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Reviews</div>
            <div className="font-medium">{institution.reviewCount}</div>
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Description</h3>
          <p className="text-sm text-muted-foreground">{institution.description}</p>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Courses</h3>
          <div className="flex flex-wrap gap-2">
            {institution.courses.map((course, i) => (
              <Badge key={i} variant="outline">
                {course.name} {course.duration && `(${course.duration})`}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Facilities</h3>
          <div className="flex flex-wrap gap-2">
            {institution.facilities.map((facility, i) => (
              <Badge key={i} variant="secondary">{facility}</Badge>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Fees</h3>
          <p className="text-lg font-medium text-primary">
            {institution.fees.currency} {institution.fees.min.toLocaleString()} - {institution.fees.max.toLocaleString()} / {institution.fees.period}
          </p>
        </div>

        {institution.contact.website && (
          <div>
            <h3 className="font-semibold mb-2">Contact</h3>
            <p className="text-sm">
              Website: <a href={institution.contact.website} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                {institution.contact.website}
              </a>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// JSON Demo Tab
function JsonDemo() {
  const [jsonData, setJsonData] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const fetchSample = async () => {
    setLoading(true);
    try {
      const response = await ApiService.getInstitutions(
        { isFeatured: true },
        { limit: 3 }
      );

      if (response.success && response.data) {
        setJsonData(JSON.stringify(response, null, 2));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSample();
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Raw API Response</CardTitle>
            <CardDescription>MongoDB-aligned JSON structure</CardDescription>
          </div>
          <Button variant="outline" onClick={fetchSample} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Refresh'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <pre className="bg-muted p-4 rounded-lg overflow-auto max-h-[600px] text-xs">
          <code>{jsonData}</code>
        </pre>
      </CardContent>
    </Card>
  );
}
