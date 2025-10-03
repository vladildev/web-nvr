import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";

import { Camera, NewCamera } from "@/types";
import { useCamera } from "@/contexts/CameraContext";
import { useSite } from "@/contexts/SiteContext"; // Assurez-vous que ce chemin est correct
import { RTSP_PRESETS, MARQUE_LISTE } from "@/types/index.ts";
import { toast } from "@/hooks/use-toast";
import { Eye, EyeOff, Rss } from "lucide-react";
import { Controller } from "react-hook-form";


interface CameraFormProps {
  camera?: Camera;
  onClose: () => void;
}

const CameraForm: React.FC<CameraFormProps> = ({ camera, onClose }) => {
  const { addCamera, updateCamera, testRTSPurl } = useCamera();
  const { sites } = useSite();
  const [showPassword, setShowPassword] = useState(false);
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  const isEditing = !!camera;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm<NewCamera>({
    defaultValues: camera || {
      name: "",
      ip: "",
      cam_url: "",
      custom_rtsp: false,
      rtsp_url_primary: "",
      rtsp_url_secondary: "",
      site_id: null,
      auth: false,
      username: "",
      password: "",
      port: "554", // Port par défaut pour RTSP
      brand: "",
      model: "",
    },
  });

  const auth = watch("auth");
  const ip = watch("ip");
  const port = watch("port");
  const username = watch("username");
  const password = watch("password");
  const brand = watch("brand");
  const [customInterfaceUrl, setCustomInterfaceUrl] = useState(
    watch("cam_url") ? true : false
  );
  const [customRtsp, setCustomRtsp] = useState(
    watch("custom_rtsp") ? true : false
  );

  const guessRtspUrl = (type: "primary" | "secondary" = "primary"): string => {
    const preset = RTSP_PRESETS.find(
      (p) => p.brand.toLowerCase() === brand.toLowerCase()
    );
    const path = preset?.[type];
    if (!path) return "";

    const creds = username && password ? `${username}:${password}@` : "";
    return `rtsp://${creds}${ip}:${port}${path}`;
  };

  const guestUrlCamera = (): string => {
    return `http://${ip}`;
  };

  const onSubmit = async (data: NewCamera) => {
    try {
      if (!customRtsp) {
        data.rtsp_url_primary = guessRtspUrl("primary");
        data.rtsp_url_secondary = guessRtspUrl("secondary");
        data.custom_rtsp = false
      } else {
        data.custom_rtsp = true;
      }


      const success = isEditing
        ? await updateCamera(camera!.id, data)
        : await addCamera(data);

      if (success) {
        onClose();
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description:
          "Une erreur s'est produite lors de l'enregistrement de la caméra.",
      });
      console.error("CameraForm error:", error);
    }
  };

  const testStream = (rtsp_url: string) => {
    if (!rtsp_url || rtsp_url.trim() === "" || /\s/.test(rtsp_url)) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "L'URL RTSP est vide ou contient des espaces.",
      });
      return;
    }
    toast({
      title: "Test en cours",
      description: "Vérification de la connexion au flux RTSP...",
      duration: 10000,
    });
    testRTSPurl(rtsp_url);
  };

  return (
    <div>
      <ScrollArea className="max-h-[70vh] overflow-y-auto scrollbar-none">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-1">
          <div className="space-y-2">
            <Label htmlFor="name">Nom</Label>
            <Input
              id="name"
              {...register("name", { required: true })}
              placeholder="Nom de la caméra"
            />
            {errors.name && (
              <p className="text-destructive text-sm">
                Un nom pour la caméra est requis
              </p>
            )}
          </div>

          {/* Site */}
          <div className="space-y-2">
            <Label>Site</Label>
            <Controller
              name="site_id"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <Select
                  value={field.value ? String(field.value) : "all"}
                  onValueChange={(value) => field.onChange(Number(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez un site" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" disabled>
                      Sélectionnez un site
                    </SelectItem>
                    {sites.map((site) => (
                      <SelectItem key={site.id} value={String(site.id)}>
                        {site.name}
                      </SelectItem>
                    ))}
                    {sites.length === 0 && (
                      <SelectItem value="none" disabled>
                        Il faut d'abord créer un site
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.site_id && (
              <p className="text-destructive text-sm">Un site est requis</p>
            )}
          </div>

          {/* IP et port */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ip">Adresse IP</Label>
              <Input
                id="ip"
                {...register("ip", { required: true })}
                placeholder="192.168.1.100"
              />
              {errors.ip && (
                <p className="text-destructive text-sm">
                  Une adresse ip est requise
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="port">Port RTSP</Label>
              <Input
                id="port"
                {...register("port")}
                placeholder="554"
                defaultValue="554"
              />
            </div>
          </div>

          {/* Auth */}
          <div className="flex items-center space-x-2 my-4">
            <Checkbox
              id="auth"
              checked={auth}
              onCheckedChange={(checked) => setValue("auth", checked === true)}
            />
            <Label htmlFor="auth" className="cursor-pointer">
              Authentification requise
            </Label>
          </div>

          {auth && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username">Nom d'utilisateur</Label>
                <Input
                  id="username"
                  {...register("username")}
                  placeholder="admin"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-muted-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Marque */}
          <div className="space-y-2">
            <Label htmlFor="brand">Marque</Label>
            <Controller
              name="brand"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <Select
                  value={field.value || ""}
                  onValueChange={(value) => {
                    field.onChange(value);
                    setValue("brand", value);

                    if (value.toLowerCase() === "autre") {
                      setShowAdvanced(true);
                      setCustomRtsp(true);
                    } else {
                      setShowAdvanced(false);
                      setCustomRtsp(false);
                      setValue("rtsp_url_primary", guessRtspUrl("primary"));
                      setValue("rtsp_url_secondary", guessRtspUrl("secondary"));
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez une marque" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none" disabled>
                      Sélectionnez une marque
                    </SelectItem>
                    {MARQUE_LISTE.map((marque) => (
                      <SelectItem key={marque} value={marque}>
                        {marque}
                      </SelectItem>
                    ))}
                    {MARQUE_LISTE.length === 0 && (
                      <SelectItem value="none" disabled>
                        Aucune marque disponible, un fichier de configuration
                        est manquant
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.brand && (
              <p className="text-destructive text-sm">Une marque est requise</p>
            )}
          </div>

          {/* Paramètres avancés */}
          <Collapsible
            open={showAdvanced}
            onOpenChange={setShowAdvanced}
            className="m-0"
          >
            <CollapsibleTrigger asChild className="w-full">
              <Button type="button" variant="link">
                {showAdvanced ? "Masquer" : "Paramètres avancés"}
              </Button>
            </CollapsibleTrigger>

            <CollapsibleContent className="mt-2 space-y-4">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={customRtsp}
                  onCheckedChange={(v) => setCustomRtsp(v === true)}
                  id="customRtsp"
                />
                <Label htmlFor="customRtsp">Personnaliser l’URL RTSP</Label>
              </div>

              <div className="space-y-2">
                <div>
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      Flux principal
                    </Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="link"
                      onClick={() =>
                        testStream(
                          customRtsp
                            ? watch("rtsp_url_primary")
                            : guessRtspUrl("primary")
                        )
                      }
                      className="p-0"
                      title="Tester le flux principal"
                    >
                      Tester le flux
                    </Button>
                  </div>
                  {customRtsp ? (
                    <Input
                      {...register("rtsp_url_primary", { required: true })}
                      placeholder="rtsp://..."
                    />
                  ) : (
                    <Input value={guessRtspUrl("primary")} readOnly />
                  )}
                  {errors.rtsp_url_primary && (
                    <p className="text-destructive text-sm">
                      Il faut renseigner au moins l'URL du flux principal
                    </p>
                  )}
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      Flux secondaire
                    </Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="link"
                      onClick={() =>
                        testStream(
                          customRtsp
                            ? watch("rtsp_url_secondary")
                            : guessRtspUrl("secondary")
                        )
                      }
                      className="p-0"
                      title="Tester le flux secondaire"
                    >
                      Tester le flux
                    </Button>
                  </div>
                  {customRtsp ? (
                    <Input
                      {...register("rtsp_url_secondary")}
                      placeholder="rtsp://..."
                    />
                  ) : (
                    <Input value={guessRtspUrl("secondary")} readOnly />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="model">Modèle</Label>
                <Input
                  id="model"
                  {...register("model")}
                  placeholder="DS-2CD2142FWD-I, etc."
                />
              </div>
            </CollapsibleContent>
          </Collapsible>
        </form>
      </ScrollArea>

      {/* Actions */}
      <div className="flex justify-end gap-2 mt-4 border-t pt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button onClick={handleSubmit(onSubmit)}>
          {isEditing ? "Enregistrer" : "Ajouter"}
        </Button>
      </div>
    </div>
  );
};

export default CameraForm;
