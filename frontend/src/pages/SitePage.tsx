
import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCamera } from "@/contexts/CameraContext";
import { useSite } from "@/contexts/SiteContext";
import Header from "@/components/Header";
import CameraCard from "@/components/CameraCard";
import { Button } from "@/components/ui/button";
import { MapPin, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";// Assurez-vous que le chemin est correct

const SitePage: React.FC = () => {
  const { siteId } = useParams<{ siteId: string }>();
  const siteIDnumber = Number(siteId);
  const { cameras, isLoading: camerasLoading, filterBySite } = useCamera();
  const { sites } = useSite();
  const navigate = useNavigate();
  
  const site = sites.find((s) => s.id === siteIDnumber);
  
  // Filtrer les caméras pour ce site
  const siteCameras = cameras.filter(
    (camera) => camera.site_id === siteIDnumber
  );
  
  useEffect(() => {
    if (siteIDnumber) {
      filterBySite(siteIDnumber);
    }
    
    return () => {
      // Réinitialiser le filtre
      filterBySite(null);
    };
  }, [siteId, filterBySite]);

  // Si le site n'existe pas
  if (!site) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="p-4">
          <Button 
            variant="outline"
            className="mb-4"
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour au tableau de bord
          </Button>
          
          <div className="p-8 text-center">
            <h1 className="text-2xl font-bold text-destructive mb-2">Site non trouvé</h1>
            <p className="text-muted-foreground">
              Le site que vous recherchez n'existe pas ou a été supprimé.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="p-4">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Button 
              variant="outline"
              size="icon"
              onClick={() => navigate('/dashboard')}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            
            <div>
              <h1 className="text-2xl font-semibold">{site.name}</h1>
              <p className="text-muted-foreground">
                {site.type} • {siteCameras.length} caméra{siteCameras.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          {/*           
          {site.latitude && site.longitude && (
            <Button 
              variant="outline"
              onClick={() => navigate(`/map?site=${site.id}`)}
            >
              <MapPin className="mr-2 h-4 w-4" />
              Voir sur la carte
            </Button>
          )} */}
        </div>
        
        {camerasLoading ? (
          <div className="camera-grid">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="camera-card">
                <div className="p-3 pb-0">
                  <Skeleton className="h-5 w-3/4" />
                </div>
                <div className="p-3">
                  <Skeleton className="h-48 w-full rounded-md" />
                </div>
                <div className="p-3 pt-0 flex justify-between">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-4 w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {siteCameras.length > 0 ? (
              <div className="camera-grid">
                {siteCameras.map(camera => (
                  <CameraCard key={camera.id} camera={camera} />
                ))}
              </div>
            ) : (
              <div className="text-center p-8">
                <p className="text-muted-foreground">
                  Aucune caméra n'est associée à ce site.
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default SitePage;
