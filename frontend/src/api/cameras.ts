// src/api/cameras.ts
import { Camera, NewCamera, TestReponse } from "@/types";
import api from "@/api/axios"; // notre instance Axios

// Récupérer toutes les caméras
export function getCameras(): Promise<Camera[]> {
  return api.get<Camera[]>("/cameras").then((res) => res.data);
}

// Ajouter une nouvelle caméra
export function addCamera(camera: NewCamera): Promise<Camera> {
  return api.post<Camera>("/cameras", camera).then((res) => res.data);
}

// Mettre à jour une caméra existante
export function updateCamera(id: number, camera: NewCamera): Promise<Camera> {
  return api.put<Camera>(`/cameras/${id}`, camera).then((res) => res.data);
}

// Supprimer une caméra
export function deleteCamera(id: number): Promise<void> {
  return api.delete<void>(`/cameras/${id}`).then(() => {});
}

// Récupérer une caméra par son ID
export function getCameraById(id: number): Promise<Camera> {
  return api.get<Camera>(`/cameras/${id}`).then((res) => res.data);
}

export function testRTSPurl(rtspUrl: string): Promise<TestReponse> {
  return api.post("/cameras/test", { flux_rtsp: rtspUrl }).then((res) => res.data);
}

export async function getSnapshot(id: number): Promise<string> {
  const response = await api.get(`/cameras/${id}/snapshot`, {
    responseType: "blob", // <- très important
  });

  // Crée une URL locale à partir du blob pour affichage dans une balise <img>
  return URL.createObjectURL(response.data);
}

