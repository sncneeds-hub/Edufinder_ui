import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Cloud, CloudRain, Sun, Wind, Droplets, Eye, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface WeatherWidgetProps {
  city: string;
  country?: string;
}

interface WeatherData {
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  visibility: number;
  icon: string;
}

export function WeatherWidget({ city, country = "India" }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchWeather() {
      try {
        // Using Open-Meteo API (free, no API key required)
        // First, get coordinates for the city using geocoding
        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            city
          )}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
          throw new Error("Failed to fetch location data");
        }

        const geoData = await geoResponse.json();
        
        if (!geoData.results || geoData.results.length === 0) {
          throw new Error("City not found");
        }

        const { latitude, longitude } = geoData.results[0];

        // Fetch weather data
        const weatherResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`
        );

        if (!weatherResponse.ok) {
          throw new Error("Failed to fetch weather data");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        // Map weather codes to conditions
        const condition = getWeatherCondition(current.weather_code);

        setWeather({
          temperature: Math.round(current.temperature_2m),
          condition,
          humidity: current.relative_humidity_2m,
          windSpeed: Math.round(current.wind_speed_10m),
          visibility: 10, // Open-Meteo doesn't provide visibility, using default
          icon: getWeatherIcon(current.weather_code),
        });
        setIsLoading(false);
      } catch (err) {
        console.error("Weather fetch error:", err);
        setError(err instanceof Error ? err.message : "Failed to load weather");
        setIsLoading(false);
      }
    }

    fetchWeather();
  }, [city]);

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-blue-50 to-sky-50">
        <CardContent className="p-4 flex items-center justify-center min-h-[120px]">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
        </CardContent>
      </Card>
    );
  }

  if (error || !weather) {
    return null; // Hide widget if weather data unavailable
  }

  const WeatherIcon = getWeatherIconComponent(weather.icon);

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-sky-50 border-blue-100">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-sm font-medium text-blue-900">Weather in {city}</p>
            <p className="text-xs text-blue-700 mt-0.5">{weather.condition}</p>
          </div>
          <WeatherIcon className="h-8 w-8 text-blue-600" />
        </div>
        
        <div className="flex items-baseline gap-1 mb-3">
          <span className="text-3xl font-bold text-blue-900">{weather.temperature}</span>
          <span className="text-lg text-blue-700">°C</span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-blue-700">
            <Droplets className="h-3.5 w-3.5" />
            <span>{weather.humidity}%</span>
          </div>
          <div className="flex items-center gap-1.5 text-blue-700">
            <Wind className="h-3.5 w-3.5" />
            <span>{weather.windSpeed} km/h</span>
          </div>
          <div className="flex items-center gap-1.5 text-blue-700">
            <Eye className="h-3.5 w-3.5" />
            <span>{weather.visibility} km</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Helper functions to map weather codes to conditions
function getWeatherCondition(code: number): string {
  if (code === 0) return "Clear";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Showers";
  if (code <= 99) return "Thunderstorm";
  return "Clear";
}

function getWeatherIcon(code: number): string {
  if (code === 0) return "sun";
  if (code <= 3) return "cloud";
  if (code <= 67) return "cloud-rain";
  return "cloud";
}

function getWeatherIconComponent(icon: string) {
  switch (icon) {
    case "sun":
      return Sun;
    case "cloud-rain":
      return CloudRain;
    case "cloud":
    default:
      return Cloud;
  }
}
