import { Facebook, Twitter, Instagram, Linkedin, Youtube, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SocialMediaLinksProps {
  links: {
    website?: string;
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
  };
  variant?: "horizontal" | "vertical";
  size?: "sm" | "default" | "lg";
}

export function SocialMediaLinks({
  links,
  variant = "horizontal",
  size = "default",
}: SocialMediaLinksProps) {
  const socialPlatforms = [
    { name: "Website", icon: Globe, url: links.website, color: "text-slate-600" },
    { name: "Facebook", icon: Facebook, url: links.facebook, color: "text-blue-600" },
    { name: "Twitter", icon: Twitter, url: links.twitter, color: "text-sky-500" },
    { name: "Instagram", icon: Instagram, url: links.instagram, color: "text-pink-600" },
    { name: "LinkedIn", icon: Linkedin, url: links.linkedin, color: "text-blue-700" },
    { name: "YouTube", icon: Youtube, url: links.youtube, color: "text-red-600" },
  ];

  const activePlatforms = socialPlatforms.filter((platform) => platform.url);

  if (activePlatforms.length === 0) {
    return null;
  }

  const buttonSize = size === "sm" ? "icon" : size === "lg" ? "icon" : "icon";
  const iconSize = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";

  return (
    <div
      className={`flex ${
        variant === "horizontal" ? "flex-row gap-2" : "flex-col gap-2"
      }`}
    >
      {activePlatforms.map((platform) => {
        const Icon = platform.icon;
        return (
          <Button
            key={platform.name}
            variant="outline"
            size={buttonSize}
            onClick={() => window.open(platform.url, "_blank")}
            className="hover:scale-110 transition-transform"
            title={`Visit ${platform.name}`}
          >
            <Icon className={`${iconSize} ${platform.color}`} />
          </Button>
        );
      })}
    </div>
  );
}
