// src/contexts/AuthContext.tsx
import React, {
  createContext,
  useContext,
  ReactNode,
  useEffect,
  useState,
} from "react";
import { login as loginAPI } from "@/api/auth";
import { getMe } from "@/api/user";
import { User, TokenResponse } from "@/types";
import { toast } from "@/hooks/use-toast";

interface AuthContextType {
  currentUser: User | null; // Utilisateur actuel, peut être null si non connecté
  isAuthenticated: boolean;
  isLoading: boolean; // Optionnel, pour gérer le chargement
  login: (u: string, p: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Hook personnalisé pour accéder facilement au contexte
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth doit etre utilisé à l'intérieur d'AuthProvider");
  return context;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const stored = localStorage.getItem("auth");
    return stored ? JSON.parse(stored).currentUser : null;
  });
  const [isLoading, setIsLoading] = useState(true); // Ajouté

  // Au chargement : vérifier le token et récupérer l'utilisateur
  useEffect(() => {
    const stored = localStorage.getItem("auth");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const localUser = parsed.user;
        setCurrentUser(localUser); // ⚠️ met le user dans le state

        if (localUser?.token) {
          getMe()
            .then((me) => {
              const fullUser = { ...me, token: localUser.token };
              localStorage.setItem("auth", JSON.stringify({ user: fullUser }));
              setCurrentUser(fullUser);
            })
            .catch(() => logout())
            .finally(() => setIsLoading(false));
        } else {
          setIsLoading(false);
        }
      } catch {
        logout();
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (username: string, password: string) => {
    try {
      setIsLoading(true); // Indique que le chargement commence
      const res = await loginAPI(username, password);
      const { access_token, login, role } = res;

      const newUser: User = {
        id: null, // sera éventuellement rempli plus tard via /user/me
        login,
        role,
        token: access_token,
      };

      localStorage.setItem("auth", JSON.stringify({ user: newUser }));
      setCurrentUser(newUser);
    } catch (error) {
      if (error.response?.status === 401) {
        toast({
          title: "Indentifiants incorrects",
          description:
            "Veuillez vérifier votre nom d'utilisateur et mot de passe.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Erreur",
          description: "Une erreur est survenue lors de la connexion.",
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false); // Indique que le chargement est terminé
    }
  };

  // 3. Déconnexion
  const logout = () => {
    localStorage.removeItem("auth");
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isLoading, // Ajouté pour indiquer si le chargement est en cours
        logout,
        login,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
