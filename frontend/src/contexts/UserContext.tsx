// src/contexts/AuthContext.tsx
import {
  getUsers as getUsersAPI,
  addUser as addUserAPI,
  deleteUser as deleteUserAPI,
  updateUser as updateUserAPI,
} from "@/api/user";
import React, {
  createContext,
  useContext,
  ReactNode,
  useEffect,
  useState,
} from "react";
import { User, NewUser } from "@/types";
import { toast } from "@/hooks/use-toast";

interface UserContextType {
  users: User[];
  isLoading: boolean;
  getUsers: () => Promise<User[]>;
  addUser: (user: NewUser) => Promise<boolean>;
  updateUser: (id: number, user: NewUser) => Promise<boolean>;
  deleteUser: (id: number) => Promise<boolean>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

// Hook personnalisé pour accéder facilement au contexte
export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (!context)
    throw new Error("useUser doit etre utilisé à l'intérieur d'UserProvider");
  return context;
};

export const UserProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const getUsers = async () => {
    try {
      setIsLoading(true); // Indique que le chargement commence
      const res = await getUsersAPI();
      setUsers(res);
      return res;
    } catch (error) {
      console.error(
        "[USER] Erreur lors de la récupération des utilisateurs :",
        error
      );
      toast({
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors de la récupération des utilisateurs"
        }.`,
        variant: "destructive",
      });
      return [];
    } finally {
      setIsLoading(false); // Indique que le chargement est terminé
    }
  };

  const addUser = async (user: NewUser) => {
    try {
      const res = await addUserAPI(user);
      setUsers((prev) => [...prev, res]);
      toast({
        title: "Utilisateur ajouté",
        description: `${res.login} a été ajouté.`,
        variant: "good",
      });
      return true;
    } catch (error) {
      console.error("[USER] Erreur lors de l'ajout de l'utilisateur :", error);
      toast({
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors de l'ajout de l'utilisateur"
        }.`,
        variant: "destructive",
      });
      return false;
    }
  };

  const updateUser = async (id: number, user: NewUser) => {
    try {
      const res = await updateUserAPI(id, user);
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...res } : u)));
      toast({
        title: "Utilisateur mis à jour",
        description: `${res.login} a été mis à jour.`,
        variant: "good",
      });
      return true;
    } catch (error) {
      console.error(
        "[USER] Erreur lors de la mise à jour de l'utilisateur :",
        error
      );
      toast({
        variant: "destructive",
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors de la mise à jour de l'utilisateur"
        }.`,
      });
      return false;
    }
  };

  const deleteUser = async (id: number) => {
    try {
      await deleteUserAPI(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      toast({
        title: "Succès",
        description: "L'utilisateur a été supprimé avec succès.",
        variant: "good",
      });
      return true;
    } catch (error) {
      console.error(
        "[USER] Erreur lors de la suppression de l'utilisateur :",
        error
      );
      toast({
        title: "Erreur",
        description: `${
          error?.response?.data?.detail ??
          "Erreur inconnue lors de la suppression de l'utilisateur"
        }.`,
        variant: "destructive",
      });
      return false;
    }
  };

  useEffect(() => {
    const loadUsers = async () => {
      await getUsers();
    };
    loadUsers();
  }, []);

  return (
    <UserContext.Provider
      value={{
        users,
        isLoading,
        getUsers,
        addUser,
        updateUser,
        deleteUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
