import { useState, useEffect } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import { FilterSidebar } from "@/components/search/FilterSidebar";
import { InstitutionCard } from "@/components/cards/InstitutionCard";
import { ApiService } from "@/lib/api-service";
import { Institution } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { SlidersHorizontal, Loader2, TrendingUp, BookmarkPlus, HelpCircle, Search } from "lucide-react";
import { SEO } from "@/components/SEO";
import { analyticsTracker } from "@/lib/analytics-tracker";
import { AutocompleteSearch } from "@/components/search/AutocompleteSearch";
import { SavedSearches, SavedSearch } from "@/components/search/SavedSearches";
import { SearchAnalytics, TrendingItem } from "@/components/search/SearchAnalytics";
import { parseSearchQuery, matchesSearchQuery } from "@/lib/search-parser";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { category: paramCategory, city: paramCity, course: paramCourse } = useParams();
  
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const [isLoading, setIsLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState<string>("results");

  // Helper to capitalize for display
  const capitalize = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ') : '';

  useEffect(() => {
    async function fetchResults() {
      setIsLoading(true);
      try {
        const query = searchParams.get("q") || "";
        const page = parseInt(searchParams.get("page") || "1");
        const sortBy = searchParams.get("sort") || "rating";
        
        // Build filters from URL params
        const filters: any = {
          search: query || undefined
        };

        // Category filter (merge path param with query param)
        const paramCategories = paramCategory ? [paramCategory] : [];
        const queryCategories = searchParams.get("category")?.split(",").filter(Boolean) || [];
        const categories = [...new Set([...paramCategories, ...queryCategories])];
        if (categories.length === 1) {
          filters.category = categories[0];
        }

        // City filter (merge path param with query param)
        const paramCities = paramCity ? [paramCity] : [];
        const queryCities = searchParams.get("city")?.split(",").filter(Boolean) || [];
        const cities = [...new Set([...paramCities, ...queryCities])];
        if (cities.length === 1) {
          filters.city = cities[0];
        }

        // Course filter (from path param)
        if (paramCourse) {
          filters.course = paramCourse.replace(/-/g, ' ');
        }

        // Type filter
        const types = searchParams.get("type")?.split(",").filter(Boolean) || [];
        if (types.length > 0) {
          filters.type = types.length === 1 ? types[0] : types;
        }

        // Board/University filter
        const boards = searchParams.get("board")?.split(",").filter(Boolean) || [];
        if (boards.length > 0) {
          filters.board = boards.length === 1 ? boards[0] : boards;
        }

        // Accreditation filter
        const accreditations = searchParams.get("accreditation")?.split(",").filter(Boolean) || [];
        if (accreditations.length > 0) {
          filters.accreditation = accreditations.length === 1 ? accreditations[0] : accreditations;
        }

        // Mode filter
        const modes = searchParams.get("mode")?.split(",").filter(Boolean) || [];
        if (modes.length > 0) {
          filters.mode = modes.length === 1 ? modes[0] : modes;
        }

        // Hostel filter
        if (searchParams.get("hostel") === "true") {
          filters.hasHostel = true;
        }

        // Fees filter
        const maxFees = searchParams.get("maxFees");
        if (maxFees) {
          filters.maxFees = parseInt(maxFees);
        }

        // Rating filter
        const minRating = searchParams.get("rating");
        if (minRating && minRating !== "0") {
          filters.minRating = parseFloat(minRating);
        }

        // Featured filter
        if (searchParams.get("featured") === "true") {
          filters.isFeatured = true;
        }

        // Build query options
        const options = {
          page,
          limit: 20,
          sortBy: sortBy === "rating" ? "rating" : sortBy === "fees-low" ? "fees.max" : sortBy === "fees-high" ? "fees.max" : sortBy === "newest" ? "createdAt" : "rating",
          sortOrder: (sortBy === "fees-low" ? "asc" : "desc") as "asc" | "desc"
        };

        // Fetch from API
        const response = await ApiService.getInstitutions(filters, options);
        
        if (response.success && response.data) {
          const fetchedInstitutions = response.data.data;
          setInstitutions(fetchedInstitutions);
          setTotalPages(response.data.meta.totalPages);
          setTotalResults(response.data.meta.total);
          setCurrentPage(response.data.meta.page);
          
          // Log search appearances
          if (fetchedInstitutions.length > 0) {
            analyticsTracker.logSearchAppearances(
              fetchedInstitutions.map(inst => inst.id),
              query || 'all'
            );
          }
        } else {
          console.error("Error fetching institutions:", response.error);
          setInstitutions([]);
          setTotalPages(1);
          setTotalResults(0);
        }
      } catch (error) {
        console.error("Error fetching search results:", error);
        setInstitutions([]);
        setTotalPages(1);
        setTotalResults(0);
      } finally {
        setIsLoading(false);
      }
    }
    fetchResults();
  }, [searchParams, paramCategory, paramCity, paramCourse]);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    
    // Update URL params immediately (autocomplete handles debouncing)
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set("q", value);
    } else {
      newParams.delete("q");
    }
    newParams.delete("page"); // Reset to page 1
    setSearchParams(newParams);
  };

  const handleSavedSearchLoad = (search: SavedSearch) => {
    // Load the saved search query and filters
    const newParams = new URLSearchParams();
    
    if (search.query) {
      newParams.set("q", search.query);
      setSearchTerm(search.query);
    }
    
    // Load all saved filters
    Object.entries(search.filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        newParams.set(key, String(value));
      }
    });
    
    setSearchParams(newParams);
    setActiveTab("results");
  };

  const handleTrendingClick = (item: TrendingItem) => {
    // Navigate to trending search
    const newParams = new URLSearchParams();
    newParams.set("q", item.name);
    setSearchTerm(item.name);
    setSearchParams(newParams);
    setActiveTab("results");
  };

  const handlePageChange = (page: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", page.toString());
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Generate SEO Metadata
  const generateSEO = () => {
    // Get site URL dynamically
    const getSiteUrl = () => {
      if (typeof window !== 'undefined') {
        return window.location.origin;
      }
      return 'https://edufinder-india-v2-qew6u5m8.sites.blink.new';
    };

    const siteUrl = getSiteUrl();

    const count = totalResults;
    const year = new Date().getFullYear();
    let title = "Search Educational Institutions | EduFinder India";
    let description = "Find the best schools, colleges, and universities in India.";
    
    if (paramCategory) {
      const cat = capitalize(paramCategory);
      const city = paramCity ? `in ${capitalize(paramCity)}` : '';
      const course = paramCourse ? `for ${capitalize(paramCourse)}` : '';
      
      title = `Top ${count > 0 ? count : 10} ${cat} ${city} ${course} - Fees & Reviews [${year}]`;
      description = `List of best ${cat} ${city} ${course}. Compare fees, syllabus, admission process, and reviews for top rated ${cat}.`;
    }

    // Generate ItemList Schema for SERP Carousel
    const itemListSchema = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "itemListElement": institutions.slice(0, 10).map((inst, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "url": `${siteUrl}/institution/${inst.id}`,
        "name": inst.name,
        "description": inst.description.substring(0, 150) + "...",
        "image": inst.image
      }))
    };

    return { title, description, structuredData: itemListSchema };
  };

  const seoData = generateSEO();

  return (
    <>
      <SEO 
        title={seoData.title}
        description={seoData.description}
        structuredData={seoData.structuredData}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          ...(paramCategory ? [{ name: capitalize(paramCategory), item: `/${paramCategory}` }] : []),
          ...(paramCity ? [{ name: capitalize(paramCity), item: `/${paramCategory}/${paramCity}` }] : []),
          ...(paramCourse ? [{ name: capitalize(paramCourse), item: `/${paramCategory}/courses/${paramCourse}` }] : [])
        ]}
      />
      
      <div className="container px-4 md:px-6 py-8">
        {/* Mobile Search & Filter */}
        <div className="lg:hidden mb-6 space-y-4">
          <AutocompleteSearch
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search institutions, cities, courses..."
            showOperatorHelp={true}
          />
          <div className="flex gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="flex-1">
                  <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <div className="mt-6">
                  <FilterSidebar />
                </div>
              </SheetContent>
            </Sheet>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="icon">
                  <HelpCircle className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="space-y-2">
                  <h4 className="font-medium">Advanced Search</h4>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Use <strong>AND</strong> to require all terms</li>
                    <li>• Use <strong>OR</strong> to match any term</li>
                    <li>• Use <strong>NOT</strong> to exclude terms</li>
                    <li>• Use <strong>"quotes"</strong> for exact phrases</li>
                  </ul>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0">
            <FilterSidebar />
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Desktop Search */}
            <div className="hidden lg:block mb-6">
              <AutocompleteSearch
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search institutions, cities, courses... (Use AND, OR, NOT operators)"
                showOperatorHelp={true}
              />
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="results">
                  Search Results
                </TabsTrigger>
                <TabsTrigger value="saved">
                  <BookmarkPlus className="h-4 w-4 mr-2" />
                  Saved Searches
                </TabsTrigger>
                <TabsTrigger value="trending">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Trending
                </TabsTrigger>
              </TabsList>

              {/* Results Tab */}
              <TabsContent value="results" className="mt-0">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div>
                    <h1 className="text-2xl font-bold font-heading">
                      {seoData.title.split('-')[0]} 
                    </h1>
                    <p className="text-muted-foreground mt-1">
                      Showing {institutions.length > 0 ? ((currentPage - 1) * 20 + 1) : 0} - {Math.min(currentPage * 20, totalResults)} of {totalResults} results
                      {searchTerm && <span> for "{searchTerm}"</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground whitespace-nowrap">Sort by:</span>
                    <Select 
                      value={searchParams.get("sort") || "rating"} 
                      onValueChange={(val) => {
                        const newParams = new URLSearchParams(searchParams);
                        newParams.set("sort", val);
                        newParams.delete("page"); // Reset to page 1 on sort change
                        setSearchParams(newParams);
                      }}
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="rating">Rating: High to Low</SelectItem>
                        <SelectItem value="fees-low">Fees: Low to High</SelectItem>
                        <SelectItem value="fees-high">Fees: High to Low</SelectItem>
                        <SelectItem value="newest">Newest First</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-32">
                <div className="relative">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <div className="absolute inset-0 h-12 w-12 rounded-full border-4 border-primary/10 border-t-transparent" />
                </div>
                <p className="text-muted-foreground mt-6 font-medium animate-pulse">Finding the best institutions for you...</p>
              </div>
            ) : institutions.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mb-8">
                  {institutions.map((inst, index) => (
                    <div key={inst.id} className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                      <InstitutionCard institution={inst} />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center mt-8">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                            className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                          />
                        </PaginationItem>
                        
                        {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                          let pageNum: number;
                          if (totalPages <= 7) {
                            pageNum = i + 1;
                          } else if (currentPage <= 4) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 3) {
                            pageNum = totalPages - 6 + i;
                          } else {
                            pageNum = currentPage - 3 + i;
                          }
                          
                          return (
                            <PaginationItem key={pageNum}>
                              <PaginationLink
                                onClick={() => handlePageChange(pageNum)}
                                isActive={currentPage === pageNum}
                                className="cursor-pointer"
                              >
                                {pageNum}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        })}

                        <PaginationItem>
                          <PaginationNext 
                            onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                            className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-32 bg-white rounded-3xl border border-dashed border-slate-300 shadow-sm">
                <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="h-10 w-10 text-slate-300" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2 font-heading">No results found</h3>
                <p className="text-slate-500 max-w-sm mx-auto mb-8">We couldn't find any institutions matching your current search and filters.</p>
                <Button 
                  variant="outline" 
                  onClick={() => setSearchParams(new URLSearchParams())}
                  className="rounded-xl border-2 font-bold px-8"
                >
                  Clear all filters
                </Button>
              </div>
            )}
              </TabsContent>

              {/* Saved Searches Tab */}
              <TabsContent value="saved" className="mt-0">
                <SavedSearches
                  onSelect={handleSavedSearchLoad}
                  currentQuery={searchTerm}
                  currentFilters={Object.fromEntries(searchParams.entries())}
                />
              </TabsContent>

              {/* Trending Tab */}
              <TabsContent value="trending" className="mt-0">
                <SearchAnalytics onTrendingClick={handleTrendingClick} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </>
  );
}
