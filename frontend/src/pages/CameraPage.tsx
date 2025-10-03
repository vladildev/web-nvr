import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCamera } from "@/contexts/CameraContext";
import { useSite } from "@/contexts/SiteContext";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit, Trash2, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"; //

const CameraPage: React.FC = () => {
  const { cameraId } = useParams<{ cameraId: string }>();
  const { cameras, setSelectedCamera, isLoading } = useCamera();
  const { getSiteNameById } = useSite();
  const navigate = useNavigate();
  const { toast } = useToast();
  // Trouver la caméra
  const camera = cameras.find((cam) => cam.id === Number(cameraId));
  const siteName = camera ? getSiteNameById(camera.site_id) : null;

  useEffect(() => {
    if (camera) {
      setSelectedCamera(camera);
    }

    return () => {
      // Réinitialiser la sélection
      setSelectedCamera(null);
    };
  }, [camera, setSelectedCamera]);

  const [fluxCamera, setFluxCamera] = useState("primary");

  if (isLoading) {
    return (
      <div className="p-4">
        <Header />
      </div>
    );
  }
  
  // Si la caméra n'existe pas
  if (!camera) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="p-4">
          <Button
            variant="outline"
            className="mb-4"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour au tableau de bord
          </Button>

          <div className="p-8 text-center">
            <h1 className="text-2xl font-bold text-destructive mb-2">
              Caméra non trouvée
            </h1>
            <p className="text-muted-foreground">
              La caméra que vous recherchez n'existe pas ou a été supprimée.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // URL de l'interface de la caméra
  const interfaceUrl = `http://${camera.ip}`;

  return (
    <div className="h-screen min-h-screen flex flex-col bg-background">
      <Header />
      <div className="p-4 h-full flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate("/dashboard")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
          {camera?.rtsp_url_secondary &&
            camera.rtsp_url_secondary.trim() !== "" && (
              <div className="flex items-center gap-2">
                <div className="flex gap-2">
                  <ToggleGroup
                    type="single"
                    value={fluxCamera}
                    onValueChange={setFluxCamera}
                    className="border rounded-lg"
                  >
                    <ToggleGroupItem value="primary">
                      Meilleure qualité
                    </ToggleGroupItem>
                    <ToggleGroupItem value="secondary">
                      Plus fluide
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
              </div>
            )}
        </div>

        <div className="flex-grow bg-card border border-border rounded-lg overflow-hidden h-full">
          {true ? (
            <div className="h-full min-h-0 flex flex-col">
              {/* Dans une implémentation réelle, ici serait le flux WebRTC */}
              <div className="flex-grow bg-black flex items-center justify-center">
                <iframe
                  src={`/go2rtc/stream.html?src=${camera.id}_${fluxCamera}`}
                  //src={`http://localhost:1985/stream.html?src=${camera.id}_${fluxCamera}`}
                  title={camera.name}
                  className="w-full h-full"
                  allowFullScreen
                  sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                  style={{ border: "none" }}
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-4 bg-card border-t border-border">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Nom</p>
                    <p>{camera.name || "554"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">IP</p>
                    <div className="flex items-center gap-1">
                      <span>{camera.ip}</span>
                      <a
                        href={interfaceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Ouvrir l'interface caméra"
                        className="text-primary hover:underline"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Site</p>
                    <p>{siteName || "Non spécifié"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Marque</p>
                    <p>{camera.brand || "Non spécifié"}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <p className="text-destructive text-2xl font-bold mb-2">
                  Caméra hors ligne
                </p>
                <p className="text-muted-foreground">
                  Impossible de se connecter à la caméra {camera.ip}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CameraPage;
