
import React from "react";
import { useCamera } from "@/contexts/CameraContext";
import CameraCard from "./CameraCard";
import { Skeleton } from "@/components/ui/skeleton";
import SiteSelector from "./SiteSelector";

const CameraGrid: React.FC = () => {
  const { isLoading, filteredCameras, filterBySite, setSearchQuery } =
    useCamera();
  if (isLoading) {
    return (
      <div className="p-4">
        <div className="mb-4">
          <Skeleton className="h-10 w-[180px]" />
        </div>
        <div className="camera-grid">
          {[...Array(8)].map((_, i) => (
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
      </div>
    );
  }

  return (
    <div className="p-4">
      <SiteSelector
        onSiteChange={filterBySite}
        onSearchChange={setSearchQuery}
      />
      <div className="camera-grid">
        {filteredCameras.length > 0 ? (
          filteredCameras.map((camera) => (
            <CameraCard camera={camera} />
          ))
        ) : (
          <div className="col-span-full text-center py-10 text-muted-foreground">
            Aucune caméra trouvée avec les filtres actuels.
          </div>
        )}
      </div>
    </div>
  );
};

export default CameraGrid;
