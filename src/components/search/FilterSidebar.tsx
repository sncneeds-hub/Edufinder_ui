import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useSearchParams, useParams } from "react-router-dom";
import { CATEGORIES, POPULAR_CITIES } from "@/data/mock";
import { LocationSearch } from "@/components/search/LocationSearch";
import { Coordinates } from "@/lib/geolocation";

export function FilterSidebar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { category: paramCategory, city: paramCity } = useParams();
  const [userLocation, setUserLocation] = useState<{
    coordinates?: Coordinates;
    city?: string;
    state?: string;
  }>();

  const handleFilterChange = (key: string, value: string, checked: boolean) => {
    const newParams = new URLSearchParams(searchParams);
    const currentValues = newParams.get(key)?.split(",") || [];
    
    if (checked) {
      if (!currentValues.includes(value)) {
        currentValues.push(value);
      }
    } else {
      const index = currentValues.indexOf(value);
      if (index > -1) {
        currentValues.splice(index, 1);
      }
    }

    if (currentValues.length > 0) {
      newParams.set(key, currentValues.join(","));
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const resetFilters = () => {
    setSearchParams(new URLSearchParams());
    setUserLocation(undefined);
  };

  const handleLocationDetected = (location: {
    coordinates: Coordinates;
    city?: string;
    state?: string;
  }) => {
    setUserLocation(location);
    
    // If we have a city, update the city filter
    if (location.city) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("city", location.city);
      newParams.delete("page"); // Reset to page 1
      setSearchParams(newParams);
    }
  };

  const isChecked = (key: string, value: string) => {
    // Check if value is in searchParams OR if it matches path params
    const inParams = (searchParams.get(key)?.split(",") || []).includes(value);
    
    if (key === 'category' && paramCategory) {
      const categoryMap: Record<string, string> = {
        'schools': 'schools',
        'colleges': 'colleges',
        // Add more if slug differs from ID
      };
      if (paramCategory === value || paramCategory === categoryMap[value]) {
        return true;
      }
    }
    
    if (key === 'city' && paramCity) {
      // Fuzzy match for city
      if (paramCity.toLowerCase().includes(value.toLowerCase()) || value.toLowerCase().includes(paramCity.toLowerCase())) {
        return true;
      }
    }

    return inParams;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">Filters</h3>
        <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8 text-xs">
          Reset All
        </Button>
      </div>

      <Accordion type="multiple" defaultValue={["location", "category", "fees", "rating"]} className="w-full">
        {/* Location-Based Search */}
        <AccordionItem value="location">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Near Me
          </AccordionTrigger>
          <AccordionContent>
            <div className="pt-2">
              <LocationSearch
                onLocationDetected={handleLocationDetected}
                currentLocation={userLocation}
              />
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Category Filter */}
        <AccordionItem value="category">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Category
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 pt-2">
              {CATEGORIES.map((cat) => (
                <div key={cat.id} className="flex items-center space-x-2">
                  <Checkbox 
                    id={cat.id} 
                    checked={isChecked("category", cat.id)}
                    onCheckedChange={(checked) => handleFilterChange("category", cat.id, !!checked)}
                  />
                  <Label htmlFor={cat.id} className="text-sm font-medium cursor-pointer">
                    {cat.title}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Location Filter */}
        <AccordionItem value="location">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Location
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 pt-2">
              {POPULAR_CITIES.map((city) => (
                <div key={city.name} className="flex items-center space-x-2">
                  <Checkbox 
                    id={city.name} 
                    checked={isChecked("city", city.name)}
                    onCheckedChange={(checked) => handleFilterChange("city", city.name, !!checked)}
                  />
                  <Label htmlFor={city.name} className="text-sm font-medium cursor-pointer">
                    {city.name}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Fees Range Filter */}
        <AccordionItem value="fees">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Fees Range (Yearly)
          </AccordionTrigger>
          <AccordionContent>
            <div className="pt-4 pb-2">
              <Slider 
                defaultValue={[searchParams.get("maxFees") ? parseInt(searchParams.get("maxFees")!) : 500000]} 
                max={1000000} 
                step={10000} 
                className="mb-4" 
                onValueChange={(val) => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set("maxFees", val[0].toString());
                  setSearchParams(newParams);
                }}
              />
              <div className="flex justify-between text-xs font-medium">
                <span>₹0</span>
                <span className="text-primary font-bold">Up to ₹{(parseInt(searchParams.get("maxFees") || "500000") / 100000).toFixed(1)}L</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Rating Filter */}
        <AccordionItem value="rating">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Minimum Rating
          </AccordionTrigger>
          <AccordionContent>
            <RadioGroup 
              value={searchParams.get("rating") || "0"} 
              onValueChange={(val) => {
                const newParams = new URLSearchParams(searchParams);
                if (val === "0") newParams.delete("rating");
                else newParams.set("rating", val);
                setSearchParams(newParams);
              }}
              className="space-y-2 pt-2"
            >
              {[
                { value: "4.5", label: "4.5+ Stars" },
                { value: "4", label: "4+ Stars" },
                { value: "3.5", label: "3.5+ Stars" },
                { value: "3", label: "3+ Stars" },
                { value: "0", label: "Any Rating" }
              ].map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={option.value} id={`r${option.value}`} />
                  <Label htmlFor={`r${option.value}`} className="text-sm font-medium cursor-pointer">
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </AccordionContent>
        </AccordionItem>

        {/* Institution Type Filter */}
        <AccordionItem value="type">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Institution Type
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 pt-2">
              {["Public", "Private", "International", "Deemed"].map((type) => (
                <div key={type} className="flex items-center space-x-2">
                  <Checkbox 
                    id={type} 
                    checked={isChecked("type", type)}
                    onCheckedChange={(checked) => handleFilterChange("type", type, !!checked)}
                  />
                  <Label htmlFor={type} className="text-sm font-medium cursor-pointer">
                    {type}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Board/University Filter */}
        <AccordionItem value="board">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Board / University
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 pt-2">
              {["CBSE", "ICSE", "State Board", "IB", "IGCSE", "Cambridge", "UGC", "AICTE"].map((board) => (
                <div key={board} className="flex items-center space-x-2">
                  <Checkbox 
                    id={board} 
                    checked={isChecked("board", board)}
                    onCheckedChange={(checked) => handleFilterChange("board", board, !!checked)}
                  />
                  <Label htmlFor={board} className="text-sm font-medium cursor-pointer">
                    {board}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Accreditation Filter */}
        <AccordionItem value="accreditation">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Accreditation
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 pt-2">
              {["AICTE", "UGC", "NAAC", "NIRF", "NBA", "ISO"].map((accred) => (
                <div key={accred} className="flex items-center space-x-2">
                  <Checkbox 
                    id={`accred-${accred}`} 
                    checked={isChecked("accreditation", accred)}
                    onCheckedChange={(checked) => handleFilterChange("accreditation", accred, !!checked)}
                  />
                  <Label htmlFor={`accred-${accred}`} className="text-sm font-medium cursor-pointer">
                    {accred}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Study Mode Filter */}
        <AccordionItem value="mode">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Study Mode
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 pt-2">
              {["Offline", "Online", "Both"].map((mode) => (
                <div key={mode} className="flex items-center space-x-2">
                  <Checkbox 
                    id={mode} 
                    checked={isChecked("mode", mode)}
                    onCheckedChange={(checked) => handleFilterChange("mode", mode, !!checked)}
                  />
                  <Label htmlFor={mode} className="text-sm font-medium cursor-pointer">
                    {mode}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Facilities Filter */}
        <AccordionItem value="facilities">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Facilities
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 pt-2">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="hostel" 
                  checked={searchParams.get("hostel") === "true"}
                  onCheckedChange={(checked) => {
                    const newParams = new URLSearchParams(searchParams);
                    if (checked) newParams.set("hostel", "true");
                    else newParams.delete("hostel");
                    setSearchParams(newParams);
                  }}
                />
                <Label htmlFor="hostel" className="text-sm font-medium cursor-pointer">
                  Hostel Available
                </Label>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Scholarship Filter */}
        <AccordionItem value="scholarship">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Scholarships
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 pt-2">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="scholarship" 
                  checked={searchParams.get("scholarship") === "true"}
                  onCheckedChange={(checked) => {
                    const newParams = new URLSearchParams(searchParams);
                    if (checked) newParams.set("scholarship", "true");
                    else newParams.delete("scholarship");
                    setSearchParams(newParams);
                  }}
                />
                <Label htmlFor="scholarship" className="text-sm font-medium cursor-pointer">
                  Scholarships Available
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="merit-scholarship" 
                  checked={searchParams.get("meritScholarship") === "true"}
                  onCheckedChange={(checked) => {
                    const newParams = new URLSearchParams(searchParams);
                    if (checked) newParams.set("meritScholarship", "true");
                    else newParams.delete("meritScholarship");
                    setSearchParams(newParams);
                  }}
                />
                <Label htmlFor="merit-scholarship" className="text-sm font-medium cursor-pointer">
                  Merit-Based Scholarships
                </Label>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Placement Filter */}
        <AccordionItem value="placement">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Placement Record
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3 pt-2">
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">
                  Minimum Placement Rate
                </Label>
                <RadioGroup 
                  value={searchParams.get("placementRate") || "0"} 
                  onValueChange={(val) => {
                    const newParams = new URLSearchParams(searchParams);
                    if (val === "0") newParams.delete("placementRate");
                    else newParams.set("placementRate", val);
                    setSearchParams(newParams);
                  }}
                  className="space-y-2"
                >
                  {[
                    { value: "90", label: "90%+" },
                    { value: "80", label: "80%+" },
                    { value: "70", label: "70%+" },
                    { value: "60", label: "60%+" },
                    { value: "0", label: "Any" }
                  ].map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <RadioGroupItem value={option.value} id={`placement-${option.value}`} />
                      <Label htmlFor={`placement-${option.value}`} className="text-sm font-medium cursor-pointer">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Institution Size Filter */}
        <AccordionItem value="size">
          <AccordionTrigger className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:no-underline">
            Institution Size
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3 pt-2">
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">
                  Minimum Faculty Count
                </Label>
                <Input
                  type="number"
                  placeholder="e.g., 50"
                  value={searchParams.get("minFaculty") || ""}
                  onChange={(e) => {
                    const newParams = new URLSearchParams(searchParams);
                    if (e.target.value) newParams.set("minFaculty", e.target.value);
                    else newParams.delete("minFaculty");
                    setSearchParams(newParams);
                  }}
                  className="h-8"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">
                  Year Founded (After)
                </Label>
                <Input
                  type="number"
                  placeholder="e.g., 1990"
                  value={searchParams.get("yearFounded") || ""}
                  onChange={(e) => {
                    const newParams = new URLSearchParams(searchParams);
                    if (e.target.value) newParams.set("yearFounded", e.target.value);
                    else newParams.delete("yearFounded");
                    setSearchParams(newParams);
                  }}
                  className="h-8"
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}