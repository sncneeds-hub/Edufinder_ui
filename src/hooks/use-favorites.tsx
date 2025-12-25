import React, { createContext, useContext, useState, useEffect } from "react";
import { Institution } from "@/data/mock";
import { toast } from "sonner";

interface FavoritesContextType {
  favorites: Institution[];
  toggleFavorite: (institution: Institution) => void;
  isFavorite: (id: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<Institution[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("favorites_list");
    if (saved) {
      setFavorites(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("favorites_list", JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (institution: Institution) => {
    const exists = favorites.find(i => i.id === institution.id);
    if (exists) {
      setFavorites(favorites.filter(i => i.id !== institution.id));
      toast.info(`${institution.name} removed from favorites.`);
    } else {
      setFavorites([...favorites, institution]);
      toast.success(`${institution.name} saved to favorites.`);
    }
  };

  const isFavorite = (id: string) => {
    return favorites.some(i => i.id === id);
  };

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error("useFavorites must be used within a FavoritesProvider");
  }
  return context;
}
