import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Share2, Facebook, Twitter, Linkedin, Link as LinkIcon, Mail, MessageCircle } from "lucide-react";
import { toast } from "sonner";

interface SocialShareButtonsProps {
  url: string;
  title: string;
  description?: string;
  variant?: "icon" | "full";
}

export function SocialShareButtons({
  url,
  title,
  description,
  variant = "icon",
}: SocialShareButtonsProps) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedDescription = description ? encodeURIComponent(description) : "";

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    whatsapp: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodedDescription}%0A%0A${encodedUrl}`,
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  const openShareWindow = (url: string) => {
    window.open(url, "_blank", "width=600,height=400");
  };

  if (variant === "icon") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-2">
            <Share2 className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={() => openShareWindow(shareLinks.facebook)}>
            <Facebook className="h-4 w-4 mr-2 text-blue-600" />
            Share on Facebook
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openShareWindow(shareLinks.twitter)}>
            <Twitter className="h-4 w-4 mr-2 text-sky-500" />
            Share on Twitter
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openShareWindow(shareLinks.linkedin)}>
            <Linkedin className="h-4 w-4 mr-2 text-blue-700" />
            Share on LinkedIn
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openShareWindow(shareLinks.whatsapp)}>
            <MessageCircle className="h-4 w-4 mr-2 text-green-600" />
            Share on WhatsApp
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => window.location.href = shareLinks.email}>
            <Mail className="h-4 w-4 mr-2" />
            Share via Email
          </DropdownMenuItem>
          <DropdownMenuItem onClick={copyToClipboard}>
            <LinkIcon className="h-4 w-4 mr-2" />
            Copy Link
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => openShareWindow(shareLinks.facebook)}
        className="gap-2"
      >
        <Facebook className="h-4 w-4 text-blue-600" />
        Facebook
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => openShareWindow(shareLinks.twitter)}
        className="gap-2"
      >
        <Twitter className="h-4 w-4 text-sky-500" />
        Twitter
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => openShareWindow(shareLinks.linkedin)}
        className="gap-2"
      >
        <Linkedin className="h-4 w-4 text-blue-700" />
        LinkedIn
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => openShareWindow(shareLinks.whatsapp)}
        className="gap-2"
      >
        <MessageCircle className="h-4 w-4 text-green-600" />
        WhatsApp
      </Button>
      <Button variant="outline" size="sm" onClick={copyToClipboard} className="gap-2">
        <LinkIcon className="h-4 w-4" />
        Copy Link
      </Button>
    </div>
  );
}
