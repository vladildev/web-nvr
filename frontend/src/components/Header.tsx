import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LogOut,
  User,
  MapPin,
  Grid2x2,
  Camera,
  Map,
} from "lucide-react";

const Header: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="bg-card border-b border-border px-4 py-3">
      <div className="mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="text-xl font-bold text-primary">
            DEOP Caméras
          </Link>
          <nav className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard" className="flex items-center">
                <Grid2x2 className="h-4 w-4" />
                <span className="hidden sm:inline ml-1">Vue multiple</span>
              </Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/map" className="flex items-center">
                <Map className="h-4 w-4" />
                <span className="hidden sm:inline ml-1">Carte</span>
              </Link>
            </Button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <User className="h-[1.2rem] w-[1.2rem]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="z-[1001] w-56">
              <DropdownMenuLabel>
                Profil de <span>{currentUser.login}</span>
              </DropdownMenuLabel>
              {(currentUser.role === "admin" || currentUser.role === "operateur") && (
                <>
                  <DropdownMenuItem onClick={() => navigate("/cameras")}>
                    <Camera className="mr-2 h-4 w-4" />
                    <span>Gestion des caméras</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/sites")}>
                    <MapPin className="mr-2 h-4 w-4" />
                    <span>Gestion des sites</span>
                  </DropdownMenuItem>
                  {currentUser.role === "admin" && (
                    <>
                      <DropdownMenuItem onClick={() => navigate("/users")}>
                        <User className="mr-2 h-4 w-4" />
                        <span>Gestion des utilisateurs</span>
                      </DropdownMenuItem>
                    </>
                  )}
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Se déconnecter</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default Header;
