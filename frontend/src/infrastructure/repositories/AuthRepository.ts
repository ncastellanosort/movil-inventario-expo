import apiClient from "../api/api-client";
import * as SecureStore from "expo-secure-store";
import { IAuthRepository } from "../../domain/repositories/IAuthRepository";
import { User } from "../../domain/entities/User";
import { supabase } from "../auth/supabase-auth";

export class AuthRepository implements IAuthRepository {
  async register(email: string, password: string): Promise<{ user: User; token: string }> {
    const response = await apiClient.post("/auth/register", { email, password });
    const { access_token, user } = response.data;
    if (access_token) {
      await SecureStore.setItemAsync("access_token", access_token);
    }
    return { user, token: access_token ?? "" };
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const response = await apiClient.post("/auth/login", { email, password });
    const { access_token, user } = response.data;
    if (access_token) {
      await SecureStore.setItemAsync("access_token", access_token);
    }
    return { user, token: access_token ?? "" };
  }

  async logout(): Promise<void> {
    await supabase.auth.signOut();
    await SecureStore.deleteItemAsync("access_token");
  }

  async getSession(): Promise<{ user: User; token: string } | null> {
    const token = await SecureStore.getItemAsync("access_token");
    if (!token) return null;
    try {
      const response = await apiClient.get("/auth/me");
      return { user: response.data, token };
    } catch {
      await SecureStore.deleteItemAsync("access_token");
      return null;
    }
  }
}
