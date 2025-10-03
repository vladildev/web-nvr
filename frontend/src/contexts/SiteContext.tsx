// src/contexts/SiteContext.tsx
import {
  getSites as getSitesAPI,
  addSite as addSiteAPI,
  updateSite as updateSiteAPI,
  deleteSite as deleteSiteAPI,
} from "@/api/sites";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Site, SiteType, SITE_TYPES, NewSite } from "@/types";
import { toast } from "@/hooks/use-toast";

interface SiteContextType {
  sites: Site[];
  selectedSiteType: SiteType | null;
  isLoading: boolean;
  getSites: () => Promise<Site[]>;
  getSiteNameById: (siteId: number) => string | null;
  addSite: (site: NewSite) => Promise<boolean>;
  updateSite: (id: number, site: Partial<Site>) => Promise<boolean>;
  deleteSite: (id: number) => Promise<boolean>;
  filterByType: (type: SiteType | null) => void;
}

const SiteContext = createContext<SiteContextType | undefined>(undefined);
// Hook personnalisé pour accéder facilement au contexte
export const useSite = (): SiteContextType => {
  const context = useContext(SiteContext);
  if (!context)
    throw new Error("useSite doit etre utilisé à l'intérieur d'SiteProvider");
  return context;
};

export const SiteProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [sites, setSites] = useState<Site[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedSiteType, setSelectedSiteType] = useState<SiteType | null>(
    null
  );

  const getSites = async () => {
    try {
      setIsLoading(true);
      const res = await getSitesAPI();
      setSites(res);
      return res;
    } catch (error) {
      console.error("[SITE] Erreur lors de la récupération des sites :", error);
      toast({
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors de la récupération des sites"
        }.`,
        variant: "destructive",
      });
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const addSite = async (site: NewSite) => {
    try {
      const res = await addSiteAPI(site);
      setSites((prev) => [...prev, res]);
      toast({
        title: "Site ajouté",
        description: `${res.name} a été ajouté.`,
        variant: "good",
      });
      return true;
    } catch (error) {
      console.error(
        "[SITE] Erreur lors de l'ajout d'un site :",
        error
      );
      toast({
        variant: "destructive",
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors de l'ajout du site"
        }.`,
      });
      return false;
    }
  };

  const updateSite = async (id: number, update: NewSite) => {
    try {
      const res = await updateSiteAPI(id, update);
      setSites((prev) =>
        prev.map((site) => (site.id === id ? res : site))
      );
      toast({
        title: "Site mis à jour",
        description: `${res.name} a été mis à jour.`,
        variant: "good",
      });
      return true;
    } catch (error) {
      console.error("[SITE] Erreur lors de la mise à jour d'un site :", error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors de la mise à jour du site"
        }.`,
      });
      return false;
    }
  };

  const deleteSite = async (id: number) => {
    try {
      await deleteSiteAPI(id);
      setSites((prev) => prev.filter((site) => site.id !== id));
      toast({
        title: "Succès",
        description: "Le site a été supprimé avec succès.",
        variant: "good",
      });
      return true;
    } catch (error) {
      console.error("[SITE] Erreur lors de la suppression d'un site :", error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors de la suppression du site"
        }.`,
      });
      return false;
    }
  };

  useEffect(() => {
    const loadSites = async () => {
      await getSites();
    };
    loadSites();
  }, []);


  const getSiteNameById = (siteId: number): string => {
    const site = sites.find((s) => s.id === siteId);
    return site?.name;
  };

  const filterByType = (type: SiteType | null) => {
    setSelectedSiteType(type);
  };

  
  return (
    <SiteContext.Provider
      value={{
        sites,
        selectedSiteType,
        isLoading,
        getSites,
        getSiteNameById,
        addSite,
        updateSite,
        deleteSite,
        filterByType,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};
