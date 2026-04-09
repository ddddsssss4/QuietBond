import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const AUTH_TOKEN_KEY = "auth_session_token";

export function getApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_DOMAIN) {
    return `https://${process.env.EXPO_PUBLIC_DOMAIN}`;
  }
  return "";
}

export async function getToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  }
  return SecureStore.getItemAsync(AUTH_TOKEN_KEY);
}

export async function apiPost<T = unknown>(
  path: string,
  body: unknown,
): Promise<{ data?: T; error?: string }> {
  try {
    const token = await getToken();
    const base = getApiBaseUrl();
    const res = await fetch(`${base}/api${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) return { error: json.error ?? "Request failed." };
    return { data: json as T };
  } catch (e) {
    return { error: "Network error. Please try again." };
  }
}

export async function apiPut<T = unknown>(
  path: string,
  body: unknown,
): Promise<{ data?: T; error?: string }> {
  try {
    const token = await getToken();
    const base = getApiBaseUrl();
    const res = await fetch(`${base}/api${path}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) return { error: json.error ?? "Request failed." };
    return { data: json as T };
  } catch (e) {
    return { error: "Network error. Please try again." };
  }
}

export async function apiGet<T = unknown>(path: string): Promise<{ data?: T; error?: string }> {
  try {
    const token = await getToken();
    const base = getApiBaseUrl();
    const res = await fetch(`${base}/api${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const json = await res.json();
    if (!res.ok) return { error: json.error ?? "Request failed." };
    return { data: json as T };
  } catch {
    return { error: "Network error. Please try again." };
  }
}
