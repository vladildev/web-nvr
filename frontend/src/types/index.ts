// Types pour notre application de vidéosurveillance

export interface RtspPreset {
  brand: string;
  primary?: string; // Chemin du flux principal
  secondary?: string; // Flux secondaire s’il existe
}

export const RTSP_PRESETS: RtspPreset[] = [
  {
    brand: "Dahua",
    primary: "/cam/realmonitor?channel=1&subtype=0",
    secondary: "/cam/realmonitor?channel=1&subtype=1",
  },
  {
    brand: "Axis",
    primary: "/axis-media/media.amp",
  },
  {
    brand: "Hikvision",
    primary: "/Streaming/Channels/101",
    secondary: "/Streaming/Channels/102",
  },
  {
    brand: "Reolink",
    primary: "/h264Preview_01_main",
    secondary: "/h264Preview_01_sub",
  },
  {
    brand: "Autre",
  },
];

export const MARQUE_LISTE = RTSP_PRESETS.map((preset) => preset.brand);
export type MarqueListe = (typeof MARQUE_LISTE)[number];

export interface Camera {
  id: number;
  name: string;
  ip: string;
  cam_url: string;
  custom_rtsp: boolean; // Indique si l'URL RTSP est personnalisée
  rtsp_url_primary: string;
  rtsp_url_secondary?: string; // Optionnel, pour les caméras avec flux secondaire
  site_id?: number;
  auth: boolean;
  username?: string;
  password?: string;
  port?: string;
  brand: MarqueListe;
  model?: string;
  online?: boolean; // côté client uniquement
  lastSeen?: string; // côté client uniquement
}

export type NewCamera = Omit<Camera, "id" | "online" | "lastSeen">;

export const SITE_TYPES = [
  "Hydroélectrique",
  "Photovoltaïque",
  "Eolien",
  "Stockage",
  "Thermique",
  "Autre",
] as const;
export type SiteType = (typeof SITE_TYPES)[number];

export interface Site {
  id: number;
  name: string;
  type?: SiteType;
  latitude?: number;
  longitude?: number;
}

export type NewSite = Omit<Site, "id">;

export const USER_ROLES = ["admin", "operateur", "visiteur"];
export type UserRole = (typeof USER_ROLES)[number];

export interface User {
  id?: number;
  login: string;
  role: UserRole;
  token?: string;
}

export type NewUser = Omit<User, "id"> & { password: string };

export interface TokenResponse {
  access_token: string;
  token_type: string;
  login: string;
  role: UserRole;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading?: boolean;
}

export interface TestReponse {
  status: boolean;
  description?: string;
  url?: string;
}
