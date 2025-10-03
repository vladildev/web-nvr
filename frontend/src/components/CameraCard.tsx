import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Camera } from "@/types";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useCamera } from "@/contexts/CameraContext";
import { useSite } from "@/contexts/SiteContext";

interface CameraCardProps {
  camera: Camera;
}

const CameraCard: React.FC<CameraCardProps> = ({ camera }) => {
  const navigate = useNavigate();
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const { getSnapshot } = useCamera();
  const { getSiteNameById } = useSite();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<boolean>(false);

  const fetchSnapshot = async () => {
    try {
      setIsLoading(true);
      const url = await getSnapshot(camera.id);
      setSnapshotUrl(url);
      setError(false);
    } catch (err) {
      setError(true);
      setSnapshotUrl(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Simuler le chargement d'une image
  useEffect(() => {
    setIsLoading(true);
    fetchSnapshot();
  }, [camera.id]);

  const ouvrirCamera = () => {
    navigate(`/camera/${camera.id}`);
  };

  return (
    <Card
      className={cn(
        "camera-card cursor-pointer transition-all hover:-translate-y-1",
        error && "camera-offline"
      )}
      onClick={ouvrirCamera}
    >
      <CardHeader className="p-3 pb-0">
        <CardTitle className="text-sm font-medium flex items-center justify-between">
          <span className="truncate">
            {camera.name} • {getSiteNameById(camera.site_id)}
          </span>
          {!error ? (
            <span className="h-2 w-2 rounded-full bg-green-500"></span>
          ) : (
            <span className="h-2 w-2 rounded-full bg-destructive"></span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3">
        <div className="relative overflow-hidden rounded-md">
          {isLoading ? (
            <div className="camera-snapshot camera-loading bg-muted flex items-center justify-center">
              <span className="text-muted-foreground">Chargement...</span>
            </div>
          ) : error ? (
            <div className="camera-snapshot camera-error bg-muted flex items-center justify-center flex-col">
              <span className="text-destructive font-medium">
                Mauvaise connexion
              </span>
              <span className="text-destructive font-small">
                Impossible de récuperer le flux
              </span>
            </div>
          ) : (
            <img
              src={snapshotUrl || ""}
              alt={camera.name}
              className="camera-snapshot"
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CameraCard;
