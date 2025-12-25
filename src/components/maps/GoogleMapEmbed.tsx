import { Card, CardContent } from "@/components/ui/card";
import { MapPin, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GoogleMapEmbedProps {
  address: string;
  city: string;
  state: string;
  country: string;
  institutionName: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export function GoogleMapEmbed({
  address,
  city,
  state,
  country,
  institutionName,
  coordinates,
}: GoogleMapEmbedProps) {
  // Create full address for Google Maps
  const fullAddress = `${address}, ${city}, ${state}, ${country}`;
  const encodedAddress = encodeURIComponent(fullAddress);
  
  // Google Maps Embed URL (works without API key for basic embed)
  const mapEmbedUrl = coordinates
    ? `https://www.google.com/maps/embed/v1/place?key=&q=${coordinates.lat},${coordinates.lng}&zoom=15`
    : `https://www.google.com/maps?q=${encodedAddress}&output=embed`;
  
  // Google Maps link to open in new tab
  const mapLinkUrl = coordinates
    ? `https://www.google.com/maps?q=${coordinates.lat},${coordinates.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

  return (
    <Card>
      <CardContent className="p-0">
        <div className="aspect-video relative overflow-hidden rounded-t-lg border-b">
          {/* Fallback to iframe with proper embed */}
          <iframe
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://www.google.com/maps?q=${encodedAddress}&output=embed`}
            title={`Map of ${institutionName}`}
          />
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium mb-1">Location</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {address}, {city}, {state}, {country}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => window.open(mapLinkUrl, '_blank')}
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Open in Google Maps
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
