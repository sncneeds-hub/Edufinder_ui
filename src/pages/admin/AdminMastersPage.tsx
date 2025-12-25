import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, BookOpen, Plus, Trash2, Globe, Building } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { categoryAPI, cityAPI } from "@/lib/api-client";
import { toast } from "sonner";

export function AdminMastersPage() {
  const [activeTab, setActiveTab] = useState("location");
  const [categories, setCategories] = useState<any[]>([]);
  const [popularCities, setPopularCities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Add Dialog states
  const [isCityDialogOpen, setIsCityDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [newCity, setNewCity] = useState({ name: '', state: '', image: '', isPopular: true });
  const [newCategory, setNewCategory] = useState({ title: '', description: '', icon: 'BookOpen' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [catsRes, citiesRes] = await Promise.all([
        categoryAPI.getAll(),
        cityAPI.getAll(true)
      ]);
      setCategories(catsRes.success ? catsRes.data : []);
      setPopularCities(citiesRes.success ? citiesRes.data : []);
    } catch (error) {
      console.error("Failed to load master data", error);
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Are you sure? This might affect institutions linked to this category.")) return;
    try {
      await categoryAPI.delete(id);
      toast.success("Category deleted");
      loadData();
    } catch (error) {
      toast.error("Failed to delete category");
    }
  };

  const handleAddCity = async () => {
    if (!newCity.name || !newCity.state) {
      toast.error("Please fill required fields");
      return;
    }
    try {
      await cityAPI.create({
        name: newCity.name,
        state: newCity.state,
        image: newCity.image || 'https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&q=80&w=800',
        is_popular: newCity.isPopular ? "1" : "0"
      });
      toast.success("City added");
      setIsCityDialogOpen(false);
      setNewCity({ name: '', state: '', image: '', isPopular: true });
      loadData();
    } catch (error) {
      toast.error("Failed to add city");
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.title) {
      toast.error("Title is required");
      return;
    }
    try {
      await categoryAPI.create({
        title: newCategory.title,
        description: newCategory.description,
        icon: newCategory.icon,
        type: newCategory.title.toLowerCase().replace(/\s+/g, '-')
      });
      toast.success("Category added");
      setIsCategoryDialogOpen(false);
      setNewCategory({ title: '', description: '', icon: 'BookOpen' });
      loadData();
    } catch (error) {
      toast.error("Failed to add category");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold font-heading">Master Data Management</h2>
            <p className="text-sm text-muted-foreground">Manage locations, categories, and course taxonomy</p>
          </div>
        </div>

        <Tabs defaultValue="location" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border p-1 h-auto grid grid-cols-2 gap-1 rounded-xl w-full max-w-md">
            <TabsTrigger value="location" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2.5">
              <MapPin className="h-4 w-4 mr-2" /> Locations
            </TabsTrigger>
            <TabsTrigger value="categories" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2.5">
              <BookOpen className="h-4 w-4 mr-2" /> Categories
            </TabsTrigger>
          </TabsList>

          {/* Location Master */}
          <TabsContent value="location" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Popular Cities */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-base font-bold flex items-center">
                    <Building className="h-4 w-4 mr-2 text-orange-500" /> Popular Cities
                  </CardTitle>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-8 w-8"
                    onClick={() => setIsCityDialogOpen(true)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y max-h-[400px] overflow-y-auto">
                    {popularCities.length === 0 ? (
                      <div className="p-4 text-center text-muted-foreground text-sm">No cities found</div>
                    ) : (
                      popularCities.map((city) => (
                        <div key={city.id} className="flex items-center justify-between p-3 hover:bg-slate-50 text-sm">
                          <div className="flex items-center gap-3">
                            {city.image && <img src={city.image} alt="" className="h-8 w-8 rounded-md object-cover" />}
                            <div>
                              <p className="font-medium">{city.name}</p>
                              <p className="text-xs text-muted-foreground">{city.state}</p>
                            </div>
                          </div>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-6 w-6 text-slate-400 hover:text-red-500"
                            onClick={() => handleDeleteCity(city.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
              
              {/* Note about countries/states */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-bold">Note</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Countries and States are currently managed dynamically based on Institution data. 
                    Only "Popular Cities" are manually managed for the homepage carousel.
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Categories Master */}
          <TabsContent value="categories" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Education Levels & Categories</CardTitle>
                  <CardDescription>Manage the taxonomy for institution classification</CardDescription>
                </div>
                <Button size="sm" onClick={() => setIsCategoryDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" /> Add Category
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Icon</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                          No categories found
                        </TableCell>
                      </TableRow>
                    ) : (
                      categories.map((cat) => (
                        <TableRow key={cat.id}>
                          <TableCell className="font-medium">{cat.title}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">{cat.description}</TableCell>
                          <TableCell><Badge variant="outline">{cat.icon}</Badge></TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-red-500"
                              onClick={() => handleDeleteCategory(cat.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Add City Dialog */}
        <Dialog open={isCityDialogOpen} onOpenChange={setIsCityDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Popular City</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>City Name</Label>
                <Input value={newCity.name} onChange={(e) => setNewCity({...newCity, name: e.target.value})} placeholder="e.g. Pune" />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input value={newCity.state} onChange={(e) => setNewCity({...newCity, state: e.target.value})} placeholder="e.g. Maharashtra" />
              </div>
              <div className="space-y-2">
                <Label>Image URL (Optional)</Label>
                <Input value={newCity.image} onChange={(e) => setNewCity({...newCity, image: e.target.value})} placeholder="https://..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCityDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddCity}>Add City</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add Category Dialog */}
        <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Institution Category</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Category Title</Label>
                <Input value={newCategory.title} onChange={(e) => setNewCategory({...newCategory, title: e.target.value})} placeholder="e.g. Professional Courses" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input value={newCategory.description} onChange={(e) => setNewCategory({...newCategory, description: e.target.value})} placeholder="e.g. Medical, Engineering, Law..." />
              </div>
              <div className="space-y-2">
                <Label>Icon Name (Lucide)</Label>
                <Input value={newCategory.icon} onChange={(e) => setNewCategory({...newCategory, icon: e.target.value})} placeholder="e.g. Briefcase" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCategoryDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddCategory}>Add Category</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}