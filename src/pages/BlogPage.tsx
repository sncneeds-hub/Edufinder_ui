import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, User, ArrowRight, BookOpen, Search as SearchIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { useEffect, useState } from "react";
import { blogAPI } from "@/lib/api-client";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";

export function BlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [categories, setCategories] = useState<string[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 6,
    total: 0,
    totalPages: 0,
    hasMore: false
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    loadPosts();
  }, [search, category, pagination.page]);

  async function fetchCategories() {
    try {
      const response = await blogAPI.getCategories();
      if (response.success && response.data) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  }

  async function loadPosts() {
    setIsLoading(true);
    try {
      const filters: any = {
        page: pagination.page,
        limit: pagination.limit
      };
      if (search) filters.search = search;
      if (category !== "all") filters.category = category;

      const response = await blogAPI.getAll(filters);
      if (response.success && response.data) {
        setPosts(response.data.data);
        setPagination(prev => ({
          ...prev,
          total: response.data!.meta.total,
          totalPages: response.data!.meta.totalPages,
          hasMore: response.data!.meta.hasMore
        }));
      }
    } catch (error) {
      console.error("Failed to load blog posts", error);
    } finally {
      setIsLoading(false);
    }
  }

  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://edufinder.india';

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": posts.slice(0, 12).map((post, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": post.title,
      "description": post.excerpt,
      "image": post.image,
      "url": `${siteUrl}/blog/${post.id}`,
      "datePublished": post.created_at,
      "author": {
        "@type": "Organization",
        "name": post.author || "EduFinder India"
      }
    }))
  };

  return (
    <>
      <SEO
        title="Blog & News - EduFinder India"
        description="Stay updated with the latest education news, admission tips, career guidance, and international education trends from EduFinder India."
        structuredData={posts.length > 0 ? itemListSchema : undefined}
      />
      <div className="font-body bg-slate-50 min-h-screen pb-20">
        <section className="bg-white border-b py-20">
          <div className="container px-4 md:px-6 text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-1.5 rounded-full mb-6">
              <BookOpen className="h-4 w-4 text-primary" />
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Education Blog & News</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-heading font-extrabold tracking-tight mb-6">
              Stay Updated with the <span className="text-primary">Latest in Education</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Expert insights, admission tips, and educational news to help you stay ahead.
            </p>

            <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-4">
              <div className="relative flex-1 group">
                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder="Search articles..."
                  className="pl-12 h-14 rounded-xl border-slate-200 shadow-sm focus:ring-primary"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  variant={category === 'all' ? 'default' : 'outline'}
                  onClick={() => setCategory('all')}
                  className="rounded-xl h-14 px-6"
                >
                  All Topics
                </Button>
                {categories.map(cat => (
                  <Button
                    key={cat}
                    variant={category === cat ? 'default' : 'outline'}
                    onClick={() => setCategory(cat)}
                    className="rounded-xl h-14 px-6"
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-12 container px-4 md:px-6">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Spinner className="h-10 w-10 text-primary" />
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <p className="text-lg">No articles published yet.</p>
              <p className="text-sm">Check back soon for updates!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post) => (
                <Card key={post.id} className="group overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 flex flex-col h-full">
                  <div className="relative h-56 overflow-hidden bg-slate-100">
                    {post.image ? (
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <BookOpen className="h-12 w-12" />
                      </div>
                    )}
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-white/90 text-primary border-none font-bold">
                        {post.category || 'News'}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader className="flex-1">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'Recent'}
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" /> {post.author?.name || 'Admin'}
                      </div>
                    </div>
                    <CardTitle className="text-xl font-bold leading-tight group-hover:text-primary transition-colors cursor-pointer">
                      <Link to={`/blog/${post.slug}`}>
                        {post.title}
                      </Link>
                    </CardTitle>
                    <p className="mt-3 text-muted-foreground text-sm line-clamp-3">
                      {post.excerpt}
                    </p>
                  </CardHeader>
                  <CardFooter className="pt-0">
                    <Button variant="link" className="p-0 h-auto font-bold text-primary group-hover:translate-x-1 transition-transform" asChild>
                      <Link to={`/blog/${post.slug}`}>
                        Read Full Article <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}

          {pagination.hasMore && (
            <div className="mt-16 text-center">
              <Button
                variant="outline"
                size="lg"
                className="rounded-full px-10 h-14 font-bold border-2"
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={isLoading}
              >
                {isLoading ? <Spinner className="mr-2" /> : null}
                Load More Articles
              </Button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
