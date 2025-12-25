import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getOnboardingStatus, type OnboardingStatus } from "@/lib/onboarding-config";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  Plus, 
  Pencil, 
  Trash2, 
  Eye,
  CheckCircle2,
  Clock
} from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { institutionAPI } from "@/lib/api-client";
import { toast } from "sonner";

export function AdminInstitutionsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null);

  useEffect(() => {
    loadInstitutions();
    loadOnboardingStatus();
  }, []);

  const loadOnboardingStatus = async () => {
    const status = await getOnboardingStatus();
    setOnboardingStatus(status);
  };

  const loadInstitutions = async () => {
    setIsLoading(true);
    try {
      const response = await institutionAPI.getAll({
        limit: 100
      });
      if (response.success && response.data) {
        setInstitutions(response.data.data || []);
      }
    } catch (error) {
      console.error("Failed to load institutions", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredInstitutions = institutions.filter(inst => {
    const matchesSearch = inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inst.city && inst.city.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === "all" || inst.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold font-heading">Institutions</h2>
            {onboardingStatus && (
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={onboardingStatus.isLimitReached ? "default" : "secondary"}>
                  Onboarding: {onboardingStatus.currentCount}/{onboardingStatus.maxInstitutions}
                </Badge>
                {!onboardingStatus.isLimitReached && (
                  <span className="text-sm text-muted-foreground">
                    {onboardingStatus.remainingSlots} slots remaining
                  </span>
                )}
              </div>
            )}
          </div>
          <Button asChild className="bg-primary hover:bg-primary/90 text-white shadow-elegant">
            <Link to="/admin/institutions/new">
              <Plus className="h-4 w-4 mr-2" />
              Add Institution
            </Link>
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-xl border shadow-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, city..." 
              className="pl-9 bg-slate-50 border-slate-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-slate-200 text-slate-600">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            <select 
              className="h-10 px-3 py-2 rounded-md border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="pending">Pending Review</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="w-[300px]">Institution</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Loading institutions...
                  </TableCell>
                </TableRow>
              ) : filteredInstitutions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No institutions found
                  </TableCell>
                </TableRow>
              ) : (
                filteredInstitutions.map((inst) => (
                  <TableRow key={inst.id} className="hover:bg-slate-50/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border bg-white">
                          <AvatarImage src={inst.logo} />
                          <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                            {inst.name.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold text-sm">{inst.name}</div>
                          <div className="text-xs text-muted-foreground truncate max-w-[200px]">{inst.type}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-medium">
                        {inst.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {inst.city}, {inst.state}
                    </TableCell>
                    <TableCell>
                      <div className={cn(
                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
                        inst.status === 'published' 
                          ? "bg-green-50 text-green-700 border-green-200" 
                          : "bg-yellow-50 text-yellow-700 border-yellow-200"
                      )}>
                        {inst.status === 'published' ? (
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                        ) : (
                          <Clock className="h-3 w-3 mr-1" />
                        )}
                        <span className="capitalize">{inst.status || 'draft'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {inst.updated_at ? new Date(inst.updated_at).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link to={`/admin/institutions/edit/${inst.id}`}>
                              <Pencil className="h-4 w-4 mr-2" /> Edit Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to={`/institution/${inst.id}`} target="_blank">
                              <Eye className="h-4 w-4 mr-2" /> View Live
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-red-600 focus:text-red-600"
                            onClick={async () => {
                              if (confirm('Are you sure you want to delete this institution?')) {
                                await institutionAPI.delete(inst.id);
                                loadInstitutions();
                                toast.success('Institution deleted');
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminLayout>
  );
}
