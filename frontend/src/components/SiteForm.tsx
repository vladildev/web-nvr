import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NewSite, Site, SITE_TYPES } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { useSite } from "@/contexts/SiteContext";
import { Controller } from "react-hook-form";

interface SiteFormProps {
  site?: Site;
  onClose: () => void;
}

const isOptionalInRange =
  (min: number, max: number, label: string) =>
  (value: number | null | undefined | string) => {
    if (value === null || value === undefined || value === "") return true;
    if (typeof value === "number" && value >= min && value <= max) return true;
    return `${label} invalide (${min} à ${max})`;
  };


const SiteForm: React.FC<SiteFormProps> = ({ site, onClose }) => {
  const { addSite, updateSite } = useSite();

  const isEditing = !!site;
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<NewSite>({
    defaultValues: site || {
      name: "",
      type: null,
      latitude: null,
      longitude: null,
    },
  });

  const watchType = watch("type");

  const onSubmit = async (data: NewSite) => {
    try {
      if (isEditing && site) {
        await updateSite(site.id, data);
        toast({ title: "Site modifié avec succès." });
      } else {
        await addSite(data);
        toast({ title: "Site ajouté avec succès." });
      }
      onClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description:
          "Une erreur s'est produite lors de l'enregistrement du site.",
      });
      console.error("Erreur API", error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nom du site</Label>
        <Input
          id="name"
          {...register("name", { required: true })}
          placeholder="Nom du site"
        />
        {errors.name && (
          <p className="text-destructive text-sm">Un nom de site est requis</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Type de site</Label>
        <Controller
          name="type"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select
              value={field.value || ""}
              onValueChange={(value) => {
                field.onChange(value);
                setValue("type", value as (typeof SITE_TYPES)[number]);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez un type de site" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none" disabled>
                  Sélectionnez un type de site
                </SelectItem>
                {SITE_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.type && (
          <p className="text-destructive text-sm">Un type de site est requis</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="latitude">Latitude</Label>
          <Input
            id="latitude"
            type="number"
            step="any"
            {...register("latitude", {
              valueAsNumber: true,
              validate: isOptionalInRange(-90, 90, "Latitude"),
            })}
            placeholder="45.1367"
          />
          {errors.latitude && (
            <p className="text-destructive text-sm">
              {errors.latitude.message?.toString()}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="longitude">Longitude</Label>
          <Input
            id="longitude"
            type="number"
            step="any"
            {...register("longitude", {
              valueAsNumber: true,
              validate: isOptionalInRange(-180, 180, "Longitude"),
            })}
            placeholder="5.8325"
          />
            {(errors.longitude) && (
            <p className="text-destructive text-sm">
              {errors.longitude.message?.toString()}
            </p>
            )}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button type="submit">{isEditing ? "Enregistrer" : "Ajouter"}</Button>
      </div>
    </form>
  );
};

export default SiteForm;
