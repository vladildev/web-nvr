import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { NewUser, User, USER_ROLES, UserRole } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { useUser } from "@/contexts/UserContext";
import { useAuth } from "@/contexts/AuthContext";
import { Eye, EyeOff } from "lucide-react";
import { Controller } from "react-hook-form";


interface UserFormProps {
  user?: User;
  onClose: () => void;
}

const UserForm: React.FC<UserFormProps> = ({ user, onClose }) => {
  const { addUser, updateUser } = useUser();
  const { currentUser } = useAuth();

  const [changePassword, setChangePassword] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const isEditing = !!user;
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<NewUser>({
    defaultValues: {
      login: user?.login,
      role: user?.role,
      password: "", // uniquement utilisé pour création
    },
  });

  const watchRole = watch("role");

  const onSubmit = async (data: NewUser) => {
    try {
      if (isEditing && user) {
        updateUser(user.id, data);
      } else {
        addUser(data);
      }
      onClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description:
          "Une erreur s'est produite lors de l'enregistrement du user.",
      });
      console.error("UserForm Erreur", error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Login */}
      <div className="space-y-2">
        <Label htmlFor="login">Login</Label>
        <Input
          id="login"
          {...register("login", { required: true })}
          placeholder="Nom d'utilisateur"
          disabled={currentUser?.id === user?.id}
        />
        {errors.login && (
          <p className="text-destructive text-sm">Nom d'utilisateur requis</p>
        )}
      </div>

      {/* Rôle */}
      {currentUser?.id !== user?.id && (
        <>
          <div className="space-y-2">
            <Label htmlFor="role">Rôle</Label>
            <Controller
              name="role"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <Select
                  value={field.value || ""}
                  onValueChange={(value) => {
                    field.onChange(value as UserRole);
                    setValue("role", value as UserRole);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez un rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none" disabled>
                      Sélectionnez un rôle
                    </SelectItem>
                    {USER_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          {errors.role && (
            <p className="text-destructive text-sm">Rôle requis</p>
          )}
        </>
      )}

      {/* Mot de passe */}
      {isEditing && (
        <div className="flex items-center space-x-2">
          <Checkbox
            id="changePassword"
            checked={changePassword}
            onCheckedChange={(checked) => setChangePassword(checked === true)}
          />
          <Label htmlFor="changePassword">Changer le mot de passe</Label>
        </div>
      )}

      {(!isEditing || changePassword) && (
        <div className="space-y-2">
          <Label htmlFor="password">Mot de passe</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Entrez un mot de passe"
              {...register("password", { required: true })}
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
          {errors.password && (
            <p className="text-destructive text-sm">Mot de passe requis</p>
          )}
        </div>
      )}

      {/* Boutons */}
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button type="submit">{isEditing ? "Enregistrer" : "Ajouter"}</Button>
      </div>
    </form>
  );
};

export default UserForm;
