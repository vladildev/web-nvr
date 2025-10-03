import React, { useEffect, useState } from "react";
import { useSite } from "@/contexts/SiteContext";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { useLocation } from "react-router-dom"; // 👈 à importer

type Props = {
  onSiteChange: (siteId: number | null) => void;
  onSearchChange: (query: string) => void;
};

const SiteSelector: React.FC<Props> = ({ onSiteChange, onSearchChange }) => {
  const { sites } = useSite();
  const [selectedSite, setSelectedSite] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const location = useLocation(); // 👈 récupérer la route actuelle

  // Reset automatique à chaque changement de page
  useEffect(() => {
    setSelectedSite("all");
    setSearchQuery("");
    onSiteChange(null);
    onSearchChange("");
  }, [location.pathname]); // 👈 se déclenche à chaque nouvelle page

  const handleSiteChange = (value: string) => {
    setSelectedSite(value);
    onSiteChange(value === "all" ? null : Number(value));
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    onSearchChange(value);
  };

  return (
    <div className="mb-4 flex flex-col md:flex-row justify-between gap-2 items-center">
      <Select value={selectedSite} onValueChange={handleSiteChange}>
        <SelectTrigger className="w-full md:w-[180px]">
          <SelectValue placeholder="Tous les sites" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tous les sites</SelectItem>
          {sites.map((site) => (
            <SelectItem key={site.id} value={String(site.id)}>
              {site.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="relative w-full md:w-[300px]">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Rechercher par nom..."
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-8"
        />
      </div>
    </div>
  );
};

export default SiteSelector;
