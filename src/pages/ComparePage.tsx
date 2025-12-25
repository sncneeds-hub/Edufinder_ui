import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { institutionAPI } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import { ArrowLeft, Download, Share2, GitCompare, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Institution {
  id: string;
  name: string;
  category: string;
  location: { city: string; state: string; country: string };
  type: string;
  rating: number;
  reviewCount: number;
  logo: string;
  image: string;
  courses: string[];
  fees: { min: number; max: number; currency: string; period: string };
  facilities: string[];
  accreditation: string[];
  hasHostel?: boolean;
  mode?: string;
}

export default function ComparePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [selectedInstitutions, setSelectedInstitutions] = useState<Institution[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadInstitutions = async () => {
      const ids = searchParams.get("ids");
      if (!ids) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      
      try {
        const idArray = ids.split(",");
        const promises = idArray.map(id => institutionAPI.getById(id));
        const results = await Promise.all(promises);
        
        const institutions = results
          .filter(res => res.success && res.data)
          .map(res => res.data as any);
        
        setSelectedInstitutions(institutions);
        
        if (institutions.length === 0) {
          setError("No institutions found with the provided IDs");
        }
      } catch (err) {
        console.error("Failed to load institutions for comparison:", err);
        setError("Failed to load institutions. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    loadInstitutions();
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading institutions for comparison...</p>
        </div>
      </div>
    );
  }

  if (error || selectedInstitutions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-4">
          <GitCompare className="h-16 w-16 mx-auto text-muted-foreground" />
          <h2 className="text-2xl font-bold">{error || "No Institutions to Compare"}</h2>
          <p className="text-muted-foreground">
            {error || "Please select institutions from the search page to compare."}
          </p>
          <Button onClick={() => navigate("/search")}>
            Go to Search
          </Button>
        </div>
      </div>
    );
  }

  // Prepare data for charts
  const priceData = selectedInstitutions.map(inst => ({
    name: inst.name.length > 20 ? inst.name.substring(0, 20) + "..." : inst.name,
    minFees: inst.fees.min,
    maxFees: inst.fees.max,
    avgFees: (inst.fees.min + inst.fees.max) / 2
  }));

  const ratingData = selectedInstitutions.map(inst => ({
    name: inst.name.length > 20 ? inst.name.substring(0, 20) + "..." : inst.name,
    rating: inst.rating,
    reviews: inst.reviewCount
  }));

  const radarData = [
    {
      feature: "Rating",
      ...Object.fromEntries(selectedInstitutions.map(inst => [
        inst.name.substring(0, 10),
        inst.rating
      ]))
    },
    {
      feature: "Facilities",
      ...Object.fromEntries(selectedInstitutions.map(inst => [
        inst.name.substring(0, 10),
        Math.min(inst.facilities.length, 10)
      ]))
    },
    {
      feature: "Courses",
      ...Object.fromEntries(selectedInstitutions.map(inst => [
        inst.name.substring(0, 10),
        Math.min(inst.courses.length, 10)
      ]))
    },
    {
      feature: "Accreditation",
      ...Object.fromEntries(selectedInstitutions.map(inst => [
        inst.name.substring(0, 10),
        inst.accreditation.length * 2
      ]))
    }
  ];

  const handleExportPDF = async () => {
    const element = document.getElementById("comparison-content");
    if (!element) return;
    
    setIsExporting(true);
    toast.info("Generating PDF...");

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        logging: false,
        useCORS: true
      });
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? "landscape" : "portrait",
        unit: "px",
        format: [canvas.width, canvas.height]
      });
      
      pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
      pdf.save(`institution-comparison-${Date.now()}.pdf`);
      
      toast.success("PDF downloaded successfully!");
    } catch (error) {
      console.error("PDF export error:", error);
      toast.error("Failed to export PDF. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy link. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-bold flex items-center">
                <GitCompare className="h-6 w-6 mr-2 text-primary" />
                Institution Comparison
              </h1>
              <p className="text-sm text-muted-foreground">Comparing {selectedInstitutions.length} institutions</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={isExporting}>
              <Download className="h-4 w-4 mr-2" />
              {isExporting ? "Exporting..." : "PDF"}
            </Button>
          </div>
        </div>
      </div>

      <div className="container px-4 py-8">
        <Tabs defaultValue="table" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="table">Details</TabsTrigger>
            <TabsTrigger value="charts">Charts</TabsTrigger>
            <TabsTrigger value="matrix">Matrix</TabsTrigger>
          </TabsList>

          <div id="comparison-content">
            <TabsContent value="table" className="mt-0">
              <div className="bg-white rounded-lg border overflow-hidden">
                <ScrollArea className="w-full">
                  <div className="min-w-[800px] p-6">
                    <Table>
                      <TableHeader>
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="w-1/6">Feature</TableHead>
                          {selectedInstitutions.map((inst) => (
                            <TableHead key={inst.id} className="text-center">
                              <div className="flex flex-col items-center gap-2 py-4">
                                <img src={inst.logo} alt="" className="h-16 w-16 object-contain mb-2" />
                                <span className="font-bold text-base leading-tight">{inst.name}</span>
                                <Badge variant="secondary">{inst.category}</Badge>
                              </div>
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-bold">Location</TableCell>
                          {selectedInstitutions.map((inst) => (
                            <TableCell key={inst.id} className="text-center">
                              {inst.location.city}, {inst.location.country}
                            </TableCell>
                          ))}
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-bold">Rating</TableCell>
                          {selectedInstitutions.map((inst) => (
                            <TableCell key={inst.id} className="text-center">
                              <span className="inline-flex items-center font-bold text-primary">
                                {inst.rating} / 5.0
                              </span>
                              <p className="text-xs text-muted-foreground">({inst.reviewCount} reviews)</p>
                            </TableCell>
                          ))}
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-bold">Type</TableCell>
                          {selectedInstitutions.map((inst) => (
                            <TableCell key={inst.id} className="text-center">{inst.type}</TableCell>
                          ))}
                        </TableRow>
                        <TableRow className="bg-yellow-50/50">
                          <TableCell className="font-bold">Estimated Fees</TableCell>
                          {selectedInstitutions.map((inst) => (
                            <TableCell key={inst.id} className="text-center font-semibold">
                              {inst.fees.currency} {inst.fees.min.toLocaleString()} - {inst.fees.max.toLocaleString()}
                              <p className="text-[10px] text-muted-foreground uppercase">{inst.fees.period}</p>
                            </TableCell>
                          ))}
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-bold">Top Courses</TableCell>
                          {selectedInstitutions.map((inst) => (
                            <TableCell key={inst.id} className="text-center">
                              <div className="flex flex-wrap justify-center gap-1">
                                {inst.courses.slice(0, 3).map(c => (
                                  <Badge key={c} variant="outline" className="text-[10px]">{c}</Badge>
                                ))}
                              </div>
                            </TableCell>
                          ))}
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-bold">Mode</TableCell>
                          {selectedInstitutions.map((inst) => (
                            <TableCell key={inst.id} className="text-center">{inst.mode || "Offline"}</TableCell>
                          ))}
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-bold">Hostel</TableCell>
                          {selectedInstitutions.map((inst) => (
                            <TableCell key={inst.id} className="text-center">{inst.hasHostel ? "Available" : "Not Available"}</TableCell>
                          ))}
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-bold">Facilities</TableCell>
                          {selectedInstitutions.map((inst) => (
                            <TableCell key={inst.id} className="text-center">
                              <div className="flex flex-wrap justify-center gap-1">
                                {inst.facilities.slice(0, 4).map(f => (
                                  <span key={f} className="text-xs bg-slate-50 px-2 py-0.5 rounded border">{f}</span>
                                ))}
                              </div>
                            </TableCell>
                          ))}
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-bold">Accreditation</TableCell>
                          {selectedInstitutions.map((inst) => (
                            <TableCell key={inst.id} className="text-center">
                              <div className="flex flex-wrap justify-center gap-1">
                                {inst.accreditation.map(a => (
                                  <Badge key={a} variant="secondary" className="text-[10px] bg-green-50 text-green-700 border-green-100">{a}</Badge>
                                ))}
                              </div>
                            </TableCell>
                          ))}
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="charts" className="mt-0 space-y-6">
              <div className="bg-white rounded-lg border p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2 text-primary" />
                  Fees Comparison
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={priceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} />
                    <Legend />
                    <Bar dataKey="minFees" fill="#3b82f6" name="Min Fees" />
                    <Bar dataKey="maxFees" fill="#8b5cf6" name="Max Fees" />
                    <Bar dataKey="avgFees" fill="#10b981" name="Avg Fees" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-lg border p-6">
                <h3 className="text-lg font-bold mb-4">Rating Comparison</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={ratingData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 5]} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="rating" fill="#f59e0b" name="Rating (out of 5)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-lg border p-6">
                <h3 className="text-lg font-bold mb-4">Feature Comparison (Radar)</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="feature" />
                    <PolarRadiusAxis domain={[0, 10]} />
                    {selectedInstitutions.map((inst, index) => (
                      <Radar
                        key={inst.id}
                        name={inst.name.substring(0, 10)}
                        dataKey={inst.name.substring(0, 10)}
                        stroke={`hsl(${index * 60}, 70%, 50%)`}
                        fill={`hsl(${index * 60}, 70%, 50%)`}
                        fillOpacity={0.3}
                      />
                    ))}
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="matrix" className="mt-0">
              <div className="bg-white rounded-lg border p-6">
                <h3 className="text-lg font-bold mb-4">Quick Comparison Matrix</h3>
                <div className="grid grid-cols-1 gap-6">
                  {selectedInstitutions.map((inst) => (
                    <div key={inst.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center gap-4 mb-4">
                        <img src={inst.logo} alt="" className="h-12 w-12 object-contain" />
                        <div>
                          <h4 className="font-bold text-lg">{inst.name}</h4>
                          <p className="text-sm text-muted-foreground">{inst.location.city}, {inst.location.country}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <p className="text-2xl font-bold text-blue-600">{inst.rating}</p>
                          <p className="text-xs text-muted-foreground">Rating</p>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <p className="text-lg font-bold text-green-600">
                            ₹{((inst.fees.min + inst.fees.max) / 2 / 100000).toFixed(1)}L
                          </p>
                          <p className="text-xs text-muted-foreground">Avg Fees</p>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                          <p className="text-2xl font-bold text-purple-600">{inst.courses.length}</p>
                          <p className="text-xs text-muted-foreground">Courses</p>
                        </div>
                        <div className="text-center p-3 bg-orange-50 rounded-lg">
                          <p className="text-2xl font-bold text-orange-600">{inst.facilities.length}</p>
                          <p className="text-xs text-muted-foreground">Facilities</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Hostel</span>
                          <Badge variant={inst.hasHostel ? "default" : "secondary"}>
                            {inst.hasHostel ? "Yes" : "No"}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Type</span>
                          <Badge variant="outline">{inst.type}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Accreditations</span>
                          <Badge variant="secondary">{inst.accreditation.length}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Reviews</span>
                          <Badge variant="outline">{inst.reviewCount}</Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
