import { useState, useEffect } from 'react';
import { Bell, BellOff, Trash2, Search, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export interface SavedSearch {
  id: string;
  name: string;
  query: string;
  filters: Record<string, any>;
  alertsEnabled: boolean;
  createdAt: string;
  lastRun?: string;
  resultCount?: number;
}

interface SavedSearchesProps {
  onSelect?: (search: SavedSearch) => void;
  currentQuery?: string;
  currentFilters?: Record<string, any>;
}

export function SavedSearches({ onSelect, currentQuery, currentFilters }: SavedSearchesProps) {
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newSearchName, setNewSearchName] = useState('');

  // Load saved searches from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('saved_searches');
    if (stored) {
      try {
        setSavedSearches(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading saved searches:', e);
      }
    }
  }, []);

  // Save to localStorage whenever changes occur
  const updateSavedSearches = (searches: SavedSearch[]) => {
    setSavedSearches(searches);
    localStorage.setItem('saved_searches', JSON.stringify(searches));
  };

  // Save current search
  const handleSaveSearch = () => {
    if (!newSearchName.trim()) {
      toast.error('Please enter a name for this search');
      return;
    }

    if (!currentQuery && (!currentFilters || Object.keys(currentFilters).length === 0)) {
      toast.error('No search criteria to save');
      return;
    }

    const newSearch: SavedSearch = {
      id: `search_${Date.now()}`,
      name: newSearchName.trim(),
      query: currentQuery || '',
      filters: currentFilters || {},
      alertsEnabled: false,
      createdAt: new Date().toISOString()
    };

    updateSavedSearches([...savedSearches, newSearch]);
    setNewSearchName('');
    setIsDialogOpen(false);
    toast.success('Search saved successfully');
  };

  // Delete saved search
  const handleDelete = (id: string) => {
    updateSavedSearches(savedSearches.filter(s => s.id !== id));
    toast.success('Search deleted');
  };

  // Toggle alerts for a search
  const toggleAlerts = (id: string) => {
    updateSavedSearches(
      savedSearches.map(s =>
        s.id === id ? { ...s, alertsEnabled: !s.alertsEnabled } : s
      )
    );
    
    const search = savedSearches.find(s => s.id === id);
    if (search) {
      toast.success(
        search.alertsEnabled
          ? 'Alerts disabled'
          : 'Alerts enabled - we\'ll notify you of new matches'
      );
    }
  };

  // Load a saved search
  const handleLoadSearch = (search: SavedSearch) => {
    // Update last run timestamp
    updateSavedSearches(
      savedSearches.map(s =>
        s.id === search.id ? { ...s, lastRun: new Date().toISOString() } : s
      )
    );

    if (onSelect) {
      onSelect(search);
    }
    toast.success('Search loaded');
  };

  // Get filter summary
  const getFilterSummary = (filters: Record<string, any>): string => {
    const parts: string[] = [];
    
    if (filters.category) parts.push(`Category: ${filters.category}`);
    if (filters.city) parts.push(`City: ${filters.city}`);
    if (filters.maxFees) parts.push(`Max Fees: ₹${filters.maxFees}`);
    if (filters.minRating) parts.push(`Min Rating: ${filters.minRating}★`);
    if (filters.type) parts.push(`Type: ${filters.type}`);
    
    return parts.length > 0 ? parts.join(' • ') : 'No filters';
  };

  // Format date
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Saved Searches</h3>
          <p className="text-sm text-muted-foreground">
            {savedSearches.length} saved search{savedSearches.length !== 1 ? 'es' : ''}
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              Save Current Search
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save Search</DialogTitle>
              <DialogDescription>
                Save your current search criteria and optionally enable alerts for new matches.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="search-name">Search Name</Label>
                <Input
                  id="search-name"
                  placeholder="e.g., Engineering Colleges in Mumbai"
                  value={newSearchName}
                  onChange={(e) => setNewSearchName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSaveSearch();
                    }
                  }}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Current Search</Label>
                <div className="p-3 bg-muted rounded-md text-sm">
                  {currentQuery && (
                    <div className="flex items-center gap-2 mb-2">
                      <Search className="h-4 w-4" />
                      <span className="font-medium">{currentQuery}</span>
                    </div>
                  )}
                  <p className="text-muted-foreground">
                    {getFilterSummary(currentFilters || {})}
                  </p>
                </div>
              </div>

              <Button onClick={handleSaveSearch} className="w-full">
                Save Search
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {savedSearches.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="h-12 w-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
              <Search className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              No saved searches yet. Save your current search to easily access it later.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {savedSearches.map((search) => (
            <Card key={search.id} className="hover:border-primary transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <CardTitle className="text-base flex items-center gap-2">
                      {search.name}
                      {search.alertsEnabled && (
                        <Badge variant="secondary" className="ml-2">
                          <Bell className="h-3 w-3 mr-1" />
                          Alerts On
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {search.query && (
                        <span className="font-medium">{search.query}</span>
                      )}
                      {search.query && Object.keys(search.filters).length > 0 && ' • '}
                      {getFilterSummary(search.filters)}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(search.createdAt)}
                    </span>
                    {search.lastRun && (
                      <span>Last run: {formatDate(search.lastRun)}</span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleAlerts(search.id)}
                      className="h-8"
                    >
                      {search.alertsEnabled ? (
                        <BellOff className="h-4 w-4" />
                      ) : (
                        <Bell className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(search.id)}
                      className="h-8 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleLoadSearch(search)}
                      className="h-8"
                    >
                      Load
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
