// src/api/user.ts
import api from "@/api/axios";
import { User, NewUser } from "@/types";

// Récupérer tous les utilisateurs
export function getUsers(): Promise<User[]> {
  return api.get<User[]>("/users").then((res) => res.data);
}

// Ajouter un nouvel utilisateur
export function addUser(user: NewUser): Promise<User> {
  return api.post<User>("/users", user).then((res) => res.data);
}

// Mettre à jour un utilisateur existant
export function updateUser(id: number, user: NewUser): Promise<User> {
  return api.put<User>(`/users/${id}`, user).then((res) => res.data);
}

// Supprimer un utilisateur
export function deleteUser(id: number): Promise<void> {
  return api.delete<void>(`/users/${id}`).then(() => {});
}

// Récupérer son propre profil (me)
export function getMe(): Promise<User> {
  return api.get<User>("/users/me").then((res) => res.data);
}
