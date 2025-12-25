import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GitCompare, Trash2, ExternalLink, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface SavedComparison {
  institutions: Array<{
    id: string;
    name: string;
    logo: string;
    category: string;
  }>;
  savedAt: string;
}

export function SavedComparisons() {
  const [savedComparisons, setSavedComparisons] = useState<SavedComparison[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadSavedComparisons();
  }, []);

  const loadSavedComparisons = () => {
    const saved = localStorage.getItem("saved_comparisons");
    if (saved) {
      setSavedComparisons(JSON.parse(saved));
    }
  };

  const deleteComparison = (index: number) => {
    const updated = savedComparisons.filter((_, i) => i !== index);
    setSavedComparisons(updated);
    localStorage.setItem("saved_comparisons", JSON.stringify(updated));
    toast.success("Comparison deleted");
  };

  const openComparison = (comparison: SavedComparison) => {
    const ids = comparison.institutions.map(i => i.id).join(",");
    navigate(`/compare?ids=${ids}`);
  };

  if (savedComparisons.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <GitCompare className="h-5 w-5 mr-2" />
            Saved Comparisons
          </CardTitle>
          <CardDescription>Your saved institution comparisons will appear here</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <GitCompare className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No saved comparisons yet</p>
            <p className="text-sm mt-1">Compare institutions and save them for later reference</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center">
            <GitCompare className="h-5 w-5 mr-2" />
            Saved Comparisons
          </span>
          <Badge variant="secondary">{savedComparisons.length}</Badge>
        </CardTitle>
        <CardDescription>Access your saved institution comparisons</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {savedComparisons.map((comparison, index) => (
            <div
              key={index}
              className="border rounded-lg p-4 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Saved {formatDistanceToNow(new Date(comparison.savedAt), { addSuffix: true })}
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {comparison.institutions.map((inst) => (
                      <div
                        key={inst.id}
                        className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border"
                      >
                        <img src={inst.logo} alt="" className="h-6 w-6 object-contain" />
                        <div>
                          <p className="text-sm font-medium">{inst.name}</p>
                          <p className="text-xs text-muted-foreground">{inst.category}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openComparison(comparison)}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="ghost">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Comparison?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete this saved comparison.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteComparison(index)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          ))}
        </div>

        {savedComparisons.length > 3 && (
          <div className="mt-4 text-center">
            <Button variant="outline" size="sm">
              View All ({savedComparisons.length})
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
