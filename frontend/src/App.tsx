import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { CameraProvider } from "@/contexts/CameraContext";
import { SiteProvider } from "@/contexts/SiteContext";
import { UserProvider } from "@/contexts/UserContext";

import ProtectedRoute from "./components/ProtectedRoute";
import Index from "./pages/Index";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import MapPage from "./pages/MapPage";
import SiteManagerPage from "./pages/SiteManagerPage";
import SitePage from "./pages/SitePage";
import CameraManagerPage from "./pages/CameraManagerPage";
import CameraPage from "./pages/CameraPage";
import UserManagerPage from "./pages/UserManagerPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Route publique */}
            <Route path="/login" element={<LoginPage />} />

            {/* Routes accessibles à tous les users authentifiés */}
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Index />} />
              <Route
                path="/dashboard"
                element={
                  <SiteProvider>
                    <CameraProvider>
                      <Dashboard />
                    </CameraProvider>
                  </SiteProvider>
                }
              />
              <Route
                path="/map"
                element={
                  <SiteProvider>
                    <MapPage />
                  </SiteProvider>
                }
              />
              <Route
                path="/site/:siteId"
                element={
                  <SiteProvider>
                    <CameraProvider>
                      <SitePage />
                    </CameraProvider>
                  </SiteProvider>
                }
              />
              <Route
                path="/camera/:cameraId"
                element={
                  <SiteProvider>
                    <CameraProvider>
                      <CameraPage />
                    </CameraProvider>
                  </SiteProvider>
                }
              />
            </Route>

            {/* Routes accessibles uniquement aux admins */}
            <Route
              element={
                <ProtectedRoute allowedRoles={["admin", "operateur"]} />
              }
            >
              <Route
                path="/sites"
                element={
                  <SiteProvider>
                    <CameraProvider>
                      <SiteManagerPage />
                    </CameraProvider>
                  </SiteProvider>
                }
              />
              <Route
                path="/cameras"
                element={
                  <SiteProvider>
                    <CameraProvider>
                      <CameraManagerPage />
                    </CameraProvider>
                  </SiteProvider>
                }
              />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route
                path="/users"
                element={
                  <UserProvider>
                    <UserManagerPage />
                  </UserProvider>
                }
              />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
