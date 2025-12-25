import { Search as SearchIcon, MapPin, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface MobileSearchProps {
  onSearch?: (query: string, location: string) => void;
  onFilterClick?: () => void;
}

export function MobileSearch({ onSearch, onFilterClick }: MobileSearchProps) {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSearch = () => {
    onSearch?.(query, location);
  };

  const handleClear = () => {
    setQuery("");
    setLocation("");
    setIsExpanded(false);
  };

  return (
    <div className="lg:hidden sticky top-16 z-40 bg-background border-b border-border px-4 py-3 safe-area-top">
      <div className={cn(
        "flex flex-col gap-2 transition-all",
        isExpanded ? "gap-3" : ""
      )}>
        {/* Main Search Bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search institutions..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsExpanded(true)}
              className="pl-9 pr-9"
              autoComplete="off"
              inputMode="search"
            />
            {query && (
              <button
                onClick={handleClear}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button
            size="icon"
            variant="outline"
            onClick={onFilterClick}
            className="flex-shrink-0"
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        {/* Location Search - Expanded */}
        {isExpanded && (
          <div className="flex gap-2 animate-slide-down">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Location (City, State)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-9"
                autoComplete="off"
                inputMode="text"
              />
            </div>
            <Button
              onClick={handleSearch}
              className="flex-shrink-0"
            >
              Search
            </Button>
          </div>
        )}
      </div>

      {/* Quick Filters */}
      {isExpanded && (
        <div className="flex gap-2 mt-3 overflow-x-auto scrollbar-hide pb-2 animate-slide-down">
          {['Schools', 'Colleges', 'Universities', 'Foreign'].map((filter) => (
            <button
              key={filter}
              className="px-3 py-1.5 bg-muted text-muted-foreground rounded-full text-xs font-medium whitespace-nowrap hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              {filter}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
