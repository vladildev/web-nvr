import {
  getCameras as fetchCamerasAPI,
  addCamera as addCameraAPI,
  updateCamera as updateCameraAPI,
  deleteCamera as deleteCameraAPI,
  getCameraById as getCameraByIdAPI,
  testRTSPurl as testRTSPurlAPI,
  getSnapshot as getSnapshotAPI,
} from "@/api/cameras";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { Camera, NewCamera } from "@/types";
import { toast } from "@/hooks/use-toast";

interface CameraContextType {
  cameras: Camera[];
  selectedCamera: Camera | null;
  isLoading: boolean;
  getCameras: () => Promise<Camera[]>;
  addCamera: (camera: NewCamera) => Promise<boolean>;
  updateCamera: (id: number, camera: NewCamera) => Promise<boolean>;
  deleteCamera: (id: number) => Promise<boolean>;
  testRTSPurl: (rtspUrl: string) => Promise<boolean>;
  getSnapshot: (id: number) => Promise<string>;
  setSelectedCamera: (camera: Camera | null) => void;
  filteredCameras: Camera[];
  filterBySite: (siteId: number | null) => void;
  setSearchQuery: (query: string) => void;
}

const CameraContext = createContext<CameraContextType | undefined>(undefined);

export const useCamera = (): CameraContextType => {
  const context = useContext(CameraContext);
  if (!context)
    throw new Error(
      "useCamera doit etre utilisé à l'intérieur d'CameraProvider"
    );
  return context;
};

export const CameraProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(null);

  const filteredCameras = cameras.filter((cam) => {
    const matchSite = !selectedSiteId || cam.site_id === selectedSiteId;
    const matchSearch = cam.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchSite && matchSearch;
  });

  const filterBySite = (siteId: number | null) => {
    setSelectedSiteId(siteId);
  };

  const getCameras = async () => {
    try {
      setIsLoading(true);
      const res = await fetchCamerasAPI();
      setCameras(res);
      return res;
    } catch (error) {
      console.error(
        "[CAMERA] Erreur lors de la récupération des caméras :",
        error
      );
      toast({
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors de la récupération des caméras"
        }.`,
        variant: "destructive",
      });
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const addCamera = async (camera: NewCamera) => {
    try {
      await checkValueCamera(camera);
      const resCamera = await addCameraAPI(camera);

      setCameras((prev) => [...prev, resCamera]);
      toast({
        title: "Caméra ajoutée",
        description: `${resCamera.name} a été ajoutée.`,
        variant: "good",
      });
      return true;
    } catch (error) {
      console.error("[CAMERA] Erreur lors de l'ajout de la caméra :", error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors de l'ajout de la caméra"
        }.`,
      });
      return false;
    }
  };

  const updateCamera = async (id: number, camera: NewCamera) => {
    try {
      await checkValueCamera(camera);

      const existingCamera = await getCameraByIdAPI(id);
      const updatedCamera = await updateCameraAPI(id, camera);

      // 2. Mettre à jour le flux via go2rtc
      if (!updatedCamera.rtsp_url_primary) {
        throw new Error("L'URL RTSP est manquante pour la caméra.");
      }

      setCameras((prev) =>
        prev.map((cam) => (cam.id === id ? updatedCamera : cam))
      );
      toast({
        title: "Caméra mise à jour",
        description: `${updatedCamera.name} a été mise à jour.`,
        variant: "good",
      });
      return true;
    } catch (error) {
      console.error(
        "[CAMERA] Erreur lors de la mise à jour de la caméra :",
        error
      );
      toast({
        variant: "destructive",
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors de la mise à jour de la caméra"
        }.`,
      });
      return false;
    }
  };

  const deleteCamera = async (id: number) => {
    try {
      await deleteCameraAPI(id);

      setCameras((prev) => prev.filter((cam) => cam.id !== id));
      toast({
        title: "Caméra supprimée",
        description: "La caméra a été supprimée avec succès.",
        variant: "good",
      });
      return true;
    } catch (err: any) {
      console.error(
        "[CAMERA] Erreur lors de la suppression de la caméra :",
        err
      );
      toast({
        variant: "destructive",
        title: "Erreur",
        description: `${
          err?.response?.data?.detail ??
          "Erreur inconnue lors de la suppression de la caméra"
        }.`,
      });
      return false;
    }
  };

  const testRTSPurl = async (rtspUrl: string) => {
    try {
      const res = await testRTSPurlAPI(rtspUrl);
      if (res.status) {
        toast({
          title: "Succès",
          description: res.description || "L'URL RTSP est valide.",
          variant: "good",
        });
        return true;
      } else {
        toast({
          title: "Échec",
          description: res.description || "L'URL RTSP n'est pas valide.",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      console.error("[CAMERA] Erreur lors du test de l'URL RTSP :", error);
      toast({
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors du test de l'URL RTSP"
        }.`,
        variant: "destructive",
      });
      return false;
    }
  };

  const getSnapshot = async (id: number) => {
    try {
      const camera = cameras.find((cam) => cam.id === id);
      if (!camera) {
        throw new Error("Caméra non trouvée.");
      }
      const snapshotUrl = await getSnapshotAPI(id);
      return snapshotUrl;
    } catch (error) {
      console.error("[CAMERA] Erreur lors de la récupération du snapshot :", error);
      throw new Error("Impossible de récuperer le flux")
    }
  };

  useEffect(() => {
    const loadCameras = async () => {
      await getCameras();
    };
    loadCameras();
  }, []);

  const checkValueCamera = async (camera: Camera | NewCamera) => {
    if (!camera.name || camera.name.trim() === "") {
      throw new Error("Le nom de la caméra est requis.");
    }
    if (!camera.site_id) {
      throw new Error("L'ID du site est requis pour la caméra.");
    }
    if (!camera.rtsp_url_primary || camera.rtsp_url_primary.trim() === "") {
      throw new Error("L'URL RTSP est manquante pour la caméra.");
    }

    // Vérifier si l'application go2rtc est en cours d'exécution

  };

  return (
    <CameraContext.Provider
      value={{
        cameras,
        selectedCamera,
        isLoading,
        getCameras,
        addCamera,
        updateCamera,
        deleteCamera,
        testRTSPurl,
        getSnapshot,
        setSelectedCamera,
        filteredCameras,
        filterBySite,
        setSearchQuery,
      }}
    >
      {children}
    </CameraContext.Provider>
  );
};
