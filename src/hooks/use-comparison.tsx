import React, { createContext, useContext, useState, useEffect } from "react";
import { Institution } from "@/data/mock";
import { toast } from "sonner";

interface ComparisonContextType {
  selectedInstitutions: Institution[];
  addToComparison: (institution: Institution) => void;
  removeFromComparison: (id: string) => void;
  clearComparison: () => void;
  isInComparison: (id: string) => boolean;
}

const ComparisonContext = createContext<ComparisonContextType | undefined>(undefined);

export function ComparisonProvider({ children }: { children: React.ReactNode }) {
  const [selectedInstitutions, setSelectedInstitutions] = useState<Institution[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("comparison_list");
    if (saved) {
      setSelectedInstitutions(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("comparison_list", JSON.stringify(selectedInstitutions));
  }, [selectedInstitutions]);

  const addToComparison = (institution: Institution) => {
    if (selectedInstitutions.length >= 6) {
      toast.error("You can compare up to 6 institutions at a time.");
      return;
    }
    if (selectedInstitutions.find(i => i.id === institution.id)) {
      toast.info("This institution is already in your comparison list.");
      return;
    }
    setSelectedInstitutions([...selectedInstitutions, institution]);
    toast.success(`${institution.name} added to comparison.`);
  };

  const removeFromComparison = (id: string) => {
    setSelectedInstitutions(selectedInstitutions.filter(i => i.id !== id));
  };

  const clearComparison = () => {
    setSelectedInstitutions([]);
  };

  const isInComparison = (id: string) => {
    return selectedInstitutions.some(i => i.id === id);
  };

  return (
    <ComparisonContext.Provider value={{ 
      selectedInstitutions, 
      addToComparison, 
      removeFromComparison, 
      clearComparison,
      isInComparison
    }}>
      {children}
    </ComparisonContext.Provider>
  );
}

export function useComparison() {
  const context = useContext(ComparisonContext);
  if (context === undefined) {
    throw new Error("useComparison must be used within a ComparisonProvider");
  }
  return context;
}
