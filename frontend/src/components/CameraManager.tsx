import React, { useState } from "react";
import { Camera, Site } from "@/types";
import { useCamera } from "@/contexts/CameraContext";
import { useSite } from "@/contexts/SiteContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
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
import CameraForm from "./CameraForm";
import SiteSelector from "./SiteSelector";

const CameraManager: React.FC = () => {
  const {
    cameras,
    isLoading,
    filteredCameras,
    deleteCamera,
    filterBySite,
    setSearchQuery,
  } = useCamera(); // Hooks du contexte caméra
  const { getSiteNameById } = useSite();

  // États locaux pour modales/dialogues
  const [showAddCamera, setShowAddCamera] = useState(false);
  const [showEditCamera, setShowEditCamera] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const navigate = useNavigate();

  // Gestion du bouton modifier
  const handleEditCamera = (camera: Camera) => {
    setSelectedCamera(camera);
    setShowEditCamera(true);
  };

  // Gestion du bouton supprimer
  const handleDeleteCamera = (camera: Camera) => {
    setSelectedCamera(camera);
    setShowDeleteConfirm(true);
  };

  // Confirmation suppression
  const confirmDeleteCamera = async () => {
    if (selectedCamera) {
      await deleteCamera(selectedCamera.id);
      setShowDeleteConfirm(false);
    }
  };

  const openCameraInterface = (camera: Camera) => {
    const url = `http://${camera.ip}`;
    window.open(url, "_blank");
  };

  const ouvrirCamera = (cameraId: number) => {
    const cameraIdString = String(cameraId);
    navigate(`/camera/${cameraIdString}`);
  };

  // Filtrage dynamique (recherche et site sélectionné)
  // const filteredCameras = cameras.filter((camera) => {
  //   const matchesSite = !selectedSite || camera.site_id === selectedSite.id;
  //   const matchesQuery = camera.name
  //     .toLowerCase()
  //     .includes(.toLowerCase());
  //   return matchesSite && matchesQuery;
  // });

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">Gestion des caméras</h1>

        <Button onClick={() => setShowAddCamera(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nouvelle caméra
        </Button>
      </div>

      <SiteSelector
        onSiteChange={filterBySite}
        onSearchChange={setSearchQuery}
      />

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Site</TableHead>
              <TableHead>IP</TableHead>
              <TableHead className="hidden md:table-cell">Marque</TableHead>
              <TableHead className="hidden md:table-cell">Modèle</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  Chargement des caméras...
                </TableCell>
              </TableRow>
            ) : filteredCameras.length > 0 ? (
              filteredCameras.map((camera) => (
                <TableRow key={camera.id}>
                  <TableCell className="font-medium">{camera.name}</TableCell>
                  <TableCell>
                    {getSiteNameById(camera.site_id) || "-"}
                  </TableCell>
                  <TableCell>{camera.ip}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {camera.brand || "—"}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {camera.model || "—"}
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
                          onClick={() => openCameraInterface(camera)}
                        >
                          <ExternalLink className="mr-2 h-4 w-4" />
                          <span>Interface web</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => ouvrirCamera(camera.id)}>
                          <Monitor className="mr-2 h-4 w-4" />
                          <span>Afficher le flux</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleEditCamera(camera)}
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          <span>Modifier</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDeleteCamera(camera)}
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
                  Aucune caméra trouvée
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Dialogue d'ajout de caméra */}
      <Dialog open={showAddCamera} onOpenChange={setShowAddCamera}>
        <DialogContent className="sm:max-w-d">
          <DialogHeader>
            <DialogTitle>Ajouter une nouvelle caméra</DialogTitle>
          </DialogHeader>
          <CameraForm onClose={() => setShowAddCamera(false)} />
        </DialogContent>
      </Dialog>

      {/* Dialogue de modification de caméra */}
      <Dialog open={showEditCamera} onOpenChange={setShowEditCamera}>
        <DialogContent className="sm:max-w-d">
          <DialogHeader>
            <DialogTitle>Modifier la caméra</DialogTitle>
          </DialogHeader>
          {selectedCamera && (
            <CameraForm
              camera={selectedCamera}
              onClose={() => setShowEditCamera(false)}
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
            Êtes-vous sûr de vouloir supprimer la caméra{" "}
            <strong>{selectedCamera?.name}</strong> ? Cette action est
            irréversible.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Annuler
            </Button>
            <Button variant="destructive" onClick={confirmDeleteCamera}>
              Supprimer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CameraManager;
