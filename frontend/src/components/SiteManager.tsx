import React, { useState, useEffect } from "react";
import { Site } from "@/types";
import { useSite } from "@/contexts/SiteContext";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  ExternalLink,
  Monitor,
} from "lucide-react";
import SiteForm from "./SiteForm";

const SiteManager: React.FC = () => {

  const navigate = useNavigate();
  const { isLoading, sites, getSites, deleteSite } = useSite();

  const [showAddSite, setShowAddSite] = useState(false);
  const [showEditSite, setShowEditSite] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);

  const handleEditSite = (site: Site) => {
    setSelectedSite(site);
    setShowEditSite(true);
  };

  const handleDeleteSite = (site: Site) => {
    setSelectedSite(site);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteSite = async () => {
    if (selectedSite) {
      await deleteSite(selectedSite.id);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">Gestion des sites</h1>

        <Button onClick={() => setShowAddSite(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau site
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Latitude</TableHead>
              <TableHead>Longitude</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  Chargement des sites...
                </TableCell>
              </TableRow>
            ) : sites.length > 0 ? (
              sites.map((site) => (
                <TableRow key={site.id}>
                  <TableCell className="font-medium">{site.name}</TableCell>
                  <TableCell>{site.type}</TableCell>
                  <TableCell>
                    {site.latitude != null ? site.latitude : "-"}
                  </TableCell>
                  <TableCell>
                    {site.longitude != null ? site.longitude : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                          <span className="sr-only">Actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => navigate(`/site/${site.id}`)}
                        >
                          <Monitor className="mr-2 h-4 w-4" />
                          <span>Afficher le site</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditSite(site)}>
                          <Edit className="mr-2 h-4 w-4" />
                          <span>Modifier</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDeleteSite(site)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          <span>Supprimer</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  Aucun site trouvée
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Dialogue d'ajout de site */}
      <Dialog open={showAddSite} onOpenChange={setShowAddSite}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ajouter un site</DialogTitle>
          </DialogHeader>
          <SiteForm
            onClose={() => {
              setShowAddSite(false);
              getSites(); // Rafraîchir la liste des sites après ajout
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Dialogue de modification de site */}
      <Dialog open={showEditSite} onOpenChange={setShowEditSite}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier le site</DialogTitle>
          </DialogHeader>
          {selectedSite && (
            <SiteForm
              site={selectedSite}
              onClose={() => {
                setShowEditSite(false);
                getSites(); // Rafraîchir la liste des sites après modification
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Dialogue de confirmation de suppression */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
          </DialogHeader>
          <p className="mb-4">
            Êtes-vous sûr de vouloir supprimer le site{" "}
            <strong>{selectedSite?.name}</strong> ? Cette action est
            irréversible.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Annuler
            </Button>
            <Button variant="destructive" onClick={confirmDeleteSite}>
              Supprimer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SiteManager;
