// src/api/sites.ts
import { Site, NewSite } from "@/types";
import api from "@/api/axios";

//refais avec le api

export function getSites(): Promise<Site[]> {
  return api.get<Site[]>("/sites").then((res) => res.data);
}

export function addSite(site: NewSite): Promise<Site> {
  return api.post<Site>("/sites", site).then((res) => res.data);
}

export function updateSite(id: number, site: NewSite): Promise<Site> {
  return api.put<Site>(`/sites/${id}`, site).then((res) => res.data);
}

export function deleteSite(id: number): Promise<void> {
  return api.delete<void>(`/sites/${id}`).then(() => {});
}
