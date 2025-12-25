import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Navigation, Loader2, MapPin } from "lucide-react";
import { getCurrentLocation, Coordinates } from "@/lib/geolocation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface LocationSearchProps {
  onLocationDetected: (location: {
    coordinates: Coordinates;
    city?: string;
    state?: string;
  }) => void;
  currentLocation?: { city?: string; state?: string };
}

export function LocationSearch({
  onLocationDetected,
  currentLocation,
}: LocationSearchProps) {
  const [isDetecting, setIsDetecting] = useState(false);

  const handleDetectLocation = async () => {
    setIsDetecting(true);
    try {
      const result = await getCurrentLocation();

      if (result.error) {
        toast.error(result.error);
        setIsDetecting(false);
        return;
      }

      if (result.city) {
        toast.success(
          `Location detected: ${result.city}${result.state ? ", " + result.state : ""}`
        );
        onLocationDetected({
          coordinates: result.coordinates,
          city: result.city,
          state: result.state,
        });
      } else {
        toast.success("Location detected");
        onLocationDetected({
          coordinates: result.coordinates,
        });
      }
    } catch (error) {
      toast.error("Failed to detect location");
      console.error("Location detection error:", error);
    } finally {
      setIsDetecting(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        className="w-full justify-start gap-2"
        onClick={handleDetectLocation}
        disabled={isDetecting}
      >
        {isDetecting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Navigation className="h-4 w-4" />
        )}
        {isDetecting ? "Detecting location..." : "Use my current location"}
      </Button>

      {currentLocation?.city && (
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          <span className="text-muted-foreground">Near:</span>
          <Badge variant="secondary" className="font-normal">
            {currentLocation.city}
            {currentLocation.state && `, ${currentLocation.state}`}
          </Badge>
        </div>
      )}
    </div>
  );
}
