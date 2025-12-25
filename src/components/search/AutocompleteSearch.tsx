import { useState, useEffect, useRef } from 'react';
import { Search as SearchIcon, Clock, TrendingUp, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ApiService } from '@/lib/api-service';

interface AutocompleteResult {
  type: 'institution' | 'city' | 'course';
  id: string;
  name: string;
  subtitle?: string;
  count?: number;
}

interface AutocompleteSearchProps {
  value: string;
  onChange: (value: string) => void;
  onSelect?: (result: AutocompleteResult) => void;
  placeholder?: string;
  className?: string;
  showOperatorHelp?: boolean;
}

export function AutocompleteSearch({
  value,
  onChange,
  onSelect,
  placeholder = 'Search institutions, cities, or courses...',
  className,
  showOperatorHelp = false
}: AutocompleteSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<AutocompleteResult[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('recent_searches');
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading recent searches:', e);
      }
    }
  }, []);

  // Debounced autocomplete fetch
  useEffect(() => {
    if (!value || value.trim().length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timeoutId = setTimeout(async () => {
      try {
        const suggestions = await fetchAutocompleteSuggestions(value);
        setResults(suggestions);
      } catch (error) {
        console.error('Autocomplete error:', error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [value]);

  // Fetch autocomplete suggestions
  async function fetchAutocompleteSuggestions(query: string): Promise<AutocompleteResult[]> {
    const suggestions: AutocompleteResult[] = [];

    try {
      // Fetch institutions
      const instResponse = await ApiService.getInstitutions(
        { search: query },
        { page: 1, limit: 5 }
      );

      if (instResponse.success && instResponse.data) {
        instResponse.data.data.forEach(inst => {
          suggestions.push({
            type: 'institution',
            id: inst._id,
            name: inst.name,
            subtitle: `${inst.location.city}, ${inst.location.state}`
          });
        });
      }

      // Add mock city suggestions (replace with real API)
      const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai'];
      cities
        .filter(city => city.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 3)
        .forEach(city => {
          suggestions.push({
            type: 'city',
            id: city,
            name: city,
            subtitle: 'City'
          });
        });

      // Add mock course suggestions (replace with real API)
      const courses = ['Engineering', 'Medical', 'MBA', 'B.Tech', 'M.Tech', 'BCA', 'MCA'];
      courses
        .filter(course => course.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 3)
        .forEach(course => {
          suggestions.push({
            type: 'course',
            id: course,
            name: course,
            subtitle: 'Course'
          });
        });
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }

    return suggestions;
  }

  // Save search to recent
  const saveRecentSearch = (search: string) => {
    const updated = [search, ...recentSearches.filter(s => s !== search)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recent_searches', JSON.stringify(updated));
  };

  // Clear recent searches
  const clearRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem('recent_searches');
  };

  // Handle result selection
  const handleSelect = (result: AutocompleteResult) => {
    onChange(result.name);
    saveRecentSearch(result.name);
    setIsOpen(false);
    if (onSelect) {
      onSelect(result);
    }
  };

  // Handle recent search click
  const handleRecentClick = (search: string) => {
    onChange(search);
    setIsOpen(false);
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown') {
        setIsOpen(true);
      }
      return;
    }

    const totalItems = results.length + recentSearches.length;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev < totalItems - 1 ? prev + 1 : prev));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < results.length) {
          handleSelect(results[selectedIndex]);
        } else if (selectedIndex >= results.length && selectedIndex < totalItems) {
          handleRecentClick(recentSearches[selectedIndex - results.length]);
        } else if (value.trim()) {
          saveRecentSearch(value);
          setIsOpen(false);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showDropdown = isOpen && (results.length > 0 || recentSearches.length > 0 || showOperatorHelp);

  return (
    <div className={cn('relative w-full', className)}>
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="pl-9 pr-10"
        />
        {value && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onChange('');
              setResults([]);
              inputRef.current?.focus();
            }}
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute top-full mt-2 w-full bg-white rounded-lg border shadow-lg z-50 max-h-96 overflow-y-auto"
        >
          {/* Operator Help */}
          {showOperatorHelp && value.length === 0 && (
            <div className="p-3 border-b bg-muted/30">
              <p className="text-xs font-medium mb-2">Search Tips:</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Use <strong>AND</strong> to require all terms</li>
                <li>• Use <strong>OR</strong> to match any term</li>
                <li>• Use <strong>NOT</strong> to exclude terms</li>
                <li>• Use <strong>"quotes"</strong> for exact phrases</li>
              </ul>
            </div>
          )}

          {/* Recent Searches */}
          {recentSearches.length > 0 && results.length === 0 && (
            <div className="p-2">
              <div className="flex items-center justify-between px-2 py-1 mb-1">
                <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Recent Searches
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearRecent}
                  className="h-6 text-xs"
                >
                  Clear
                </Button>
              </div>
              {recentSearches.map((search, idx) => (
                <button
                  key={idx}
                  onClick={() => handleRecentClick(search)}
                  className={cn(
                    'w-full text-left px-3 py-2 rounded-md hover:bg-muted transition-colors',
                    selectedIndex === results.length + idx && 'bg-muted'
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{search}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="p-4 text-center text-sm text-muted-foreground">
              Searching...
            </div>
          )}

          {/* Autocomplete Results */}
          {!isLoading && results.length > 0 && (
            <div className="p-2">
              {results.map((result, idx) => (
                <button
                  key={`${result.type}-${result.id}`}
                  onClick={() => handleSelect(result)}
                  className={cn(
                    'w-full text-left px-3 py-2 rounded-md hover:bg-muted transition-colors',
                    selectedIndex === idx && 'bg-muted'
                  )}
                >
                  <div className="flex items-center gap-3">
                    {result.type === 'institution' && (
                      <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">
                          {result.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    {result.type === 'city' && (
                      <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <TrendingUp className="h-4 w-4 text-blue-600" />
                      </div>
                    )}
                    {result.type === 'course' && (
                      <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-green-600">C</span>
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="text-sm font-medium">{result.name}</div>
                      {result.subtitle && (
                        <div className="text-xs text-muted-foreground">{result.subtitle}</div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* No Results */}
          {!isLoading && value.length >= 2 && results.length === 0 && (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No suggestions found
            </div>
          )}
        </div>
      )}
    </div>
  );
}
