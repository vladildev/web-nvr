// src/api/auth.ts
import api from "@/api/axios";
import { TokenResponse } from "@/types";

// 1) login (anciennement POST /token)
export function login(
  username: string,
  password: string
): Promise<TokenResponse> {
  // Remarque : on envoie un form-url-encoded
  return api.post<TokenResponse>(
      `auth/token`,
      new URLSearchParams({ username, password })
    )
    .then((res) => res.data);
}
