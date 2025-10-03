import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useSite } from "@/contexts/SiteContext";
import { useNavigate } from "react-router-dom";
import "leaflet/dist/leaflet.css";

// 🎨 Couleurs par type
const typeColors: Record<string, string> = {
  Hydroélectrique: "#0077b6",
  Photovoltaïque: "#f4a261",
  Eolien: "#2a9d8f",
  Stockage: "#ffca3a",
  Thermique: "#e76f51",
  Autre: "#999999",
};

// Icône personnalisée pour chaque type
const getCustomIcon = (type: string) =>
  L.divIcon({
    html: `<div style="
        background-color: ${typeColors[type] || "#666"};
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 0 4px rgba(0,0,0,0.4);
      "></div>`,
    className: "custom-marker",
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -10],
  });

// Composant pour ajouter la légende à la carte
const LegendControl = () => {
  const map = useMap();

  useEffect(() => {
    const legend = new L.Control({ position: "topright" });

    legend.onAdd = () => {
      const div = L.DomUtil.create("div", "info legend");
      div.style.background = "white";
      div.style.padding = "10px";
      div.style.borderRadius = "8px";
      div.style.boxShadow = "0 0 8px rgba(0,0,0,0.2)";
      div.style.lineHeight = "1.4";
      div.innerHTML =
        "<strong>Types de sites</strong><br><br>" +
        Object.entries(typeColors)
          .map(
            ([type, color]) =>
              `<i style="background:${color}; width:12px; height:12px; display:inline-block; margin-right:6px; border-radius:50%;"></i>${type}`
          )
          .join("<br>");
      return div;
    };

    legend.addTo(map);
    return () => {
      legend.remove();
    };
  }, [map]);

  return null;
};

const Map = () => {
  const { sites, isLoading } = useSite();
  const navigate = useNavigate();

  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const clickedMarkers = useRef<Record<number, boolean>>({});

  useEffect(() => {
    const checkTouch = () =>
      setIsTouchDevice(window.matchMedia("(pointer: coarse)").matches);
    checkTouch();
  }, []);

  return (
    <MapContainer
      center={[46.2276, 2.2137]} // Centre France
      zoom={6}
      scrollWheelZoom={true}
      className="h-screen w-full"
      style={{ height: "100%", width: "100%" }} // ← Important !
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {/* Ajout de la légende */}
      <LegendControl />

      {/* Marqueurs */}
      {!isLoading &&
        sites
          .filter(
            (site) => (site.latitude || 0) !== 0 || (site.longitude || 0) !== 0
          )
          .map((site) => (
            <Marker
              key={site.id}
              icon={getCustomIcon(site.type)}
              position={[site.latitude!, site.longitude!]}
              eventHandlers={{
                mouseover: (e) => {
                  if (!isTouchDevice) e.target.openPopup();
                },
                mouseout: (e) => {
                  if (!isTouchDevice) {
                    e.target.closePopup();
                    clickedMarkers.current[site.id] = false;
                  }
                },
                click: (e) => {
                  if (isTouchDevice) {
                    if (!clickedMarkers.current[site.id]) {
                      e.target.openPopup();
                      clickedMarkers.current[site.id] = true;
                      setTimeout(() => {
                        clickedMarkers.current[site.id] = false;
                      }, 2000);
                    } else {
                      navigate(`/site/${site.id}`);
                    }
                  } else {
                    navigate(`/site/${site.id}`);
                  }
                },
              }}
            >
              <Popup>
                <strong>{site.name}</strong>
                <br />
                Type : {site.type}
              </Popup>
            </Marker>
          ))}
    </MapContainer>
  );
};

export default Map;
