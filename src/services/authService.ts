
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_ENDPOINTS } from "../config/api";

// ========================================
// ASYNC STORAGE KEY
// ========================================

const AUTH_TOKEN_KEY = "token";
const AUTH_USER_KEY = "user";

// ========================================
// INTERFACE USER
// ========================================

export interface UserData {
  id: number;
  name: string;
  email: string;
  no_hp: string | null;
  foto: string | null;
}

// ========================================
// INTERFACE AUTH RESPONSE
// ========================================

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: UserData;
}

// ========================================
// INTERFACE REGISTER PAYLOAD
// ========================================

export interface RegisterPayload {
  name: string;
  email: string;
  no_hp: string;
  password: string;
  password_confirmation: string;
}

// ========================================
// INTERFACE LOGIN PAYLOAD
// ========================================

export interface LoginPayload {
  email: string;
  password: string;
}

// ========================================
// INTERFACE AUTH SESSION
// ========================================

export interface AuthSession {
  token: string;
  user: UserData | null;
}

// ========================================
// HANDLE API RESPONSE
// ========================================

async function handleApiResponse<T>(
  response: Response
): Promise<T> {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (data?.errors) {
      const firstError = Object.values(data.errors)
        .flat()
        .find((message) => typeof message === "string");

      throw new Error(
        (firstError as string) ||
          data.message ||
          `Permintaan gagal dengan status HTTP ${response.status}.`
      );
    }

    throw new Error(
      data?.message ||
        `Permintaan gagal dengan status HTTP ${response.status}.`
    );
  }

  return data as T;
}

// ========================================
// SAVE AUTH DATA
// ========================================

async function saveAuthData(
  data: AuthResponse
): Promise<void> {
  await AsyncStorage.setItem(
    AUTH_TOKEN_KEY,
    data.token
  );

  await AsyncStorage.setItem(
    AUTH_USER_KEY,
    JSON.stringify(data.user)
  );
}

// ========================================
// SAVE AUTH SESSION (used by login screen)
// ========================================

export async function saveAuthSession(
  user: UserData,
  token: string
): Promise<void> {
  await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
  await AsyncStorage.setItem(
    AUTH_USER_KEY,
    JSON.stringify(user)
  );
}

// ========================================
// REGISTER API
// ========================================

export async function registerApi(
  payload: RegisterPayload
): Promise<AuthResponse> {
  try {
    console.log("========== REGISTER DEBUG ==========");
    console.log("REGISTER URL:", API_ENDPOINTS.REGISTER);

    const response = await fetch(
      API_ENDPOINTS.REGISTER,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    console.log("REGISTER STATUS:", response.status);

    const data =
      await handleApiResponse<AuthResponse>(response);

    await saveAuthData(data);

    console.log("REGISTER SUCCESS:", data.message);

    return data;
  } catch (error) {
    console.error("REGISTER ERROR:", error);

    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke server Laravel. Periksa alamat API, koneksi Wi-Fi, dan pastikan server Laravel sedang berjalan."
      );
    }

    throw error;
  }
}

// ========================================
// LOGIN API
// ========================================

export async function loginApi(
  payload: LoginPayload
): Promise<AuthResponse> {
  try {
    console.log("========== LOGIN DEBUG ==========");
    console.log("LOGIN URL:", API_ENDPOINTS.LOGIN);

    const response = await fetch(
      API_ENDPOINTS.LOGIN,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    console.log("LOGIN STATUS:", response.status);

    const data =
      await handleApiResponse<AuthResponse>(response);

    await saveAuthData(data);

    console.log("LOGIN SUCCESS:", data.message);

    return data;
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke server Laravel. Periksa alamat API dan koneksi jaringan."
      );
    }

    throw error;
  }
}

// ========================================
// GET AUTH TOKEN
// ========================================

export async function getAuthToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
  } catch (error) {
    console.error("GET TOKEN ERROR:", error);
    return null;
  }
}

// ========================================
// GET SAVED USER
// ========================================

export async function getSavedUser(): Promise<UserData | null> {
  try {
    const userData = await AsyncStorage.getItem(
      AUTH_USER_KEY
    );

    if (!userData) {
      return null;
    }

    return JSON.parse(userData) as UserData;
  } catch (error) {
    console.error("GET USER ERROR:", error);
    return null;
  }
}

// ========================================
// GET AUTH SESSION
// ========================================

export async function getAuthSession(): Promise<AuthSession | null> {
  try {
    const token = await getAuthToken();

    if (!token) {
      return null;
    }

    const user = await getSavedUser();

    return {
      token,
      user,
    };
  } catch (error) {
    console.error("GET AUTH SESSION ERROR:", error);
    return null;
  }
}

// ========================================
// GET PROFILE API
// ========================================

export async function getProfileApi(): Promise<UserData> {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error(
        "Token autentikasi tidak ditemukan. Silakan login kembali."
      );
    }

    const response = await fetch(
      API_ENDPOINTS.PROFILE,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await handleApiResponse<{
      success: boolean;
      user: UserData;
    }>(response);

    if (data.user) {
      await AsyncStorage.setItem(
        AUTH_USER_KEY,
        JSON.stringify(data.user)
      );
    }

    return data.user;
  } catch (error) {
    console.error("GET PROFILE ERROR:", error);
    throw error;
  }
}

// ========================================
// LOGOUT API
// ========================================

export async function logoutApi(): Promise<void> {
  try {
    const token = await getAuthToken();

    if (token) {
      const response = await fetch(
        API_ENDPOINTS.LOGOUT,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await handleApiResponse(response);
    }
  } catch (error) {
    console.error("LOGOUT API ERROR:", error);
  } finally {
    await clearAuthData();
  }
}

// ========================================
// CLEAR AUTH DATA
// ========================================

export async function clearAuthData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([
      AUTH_TOKEN_KEY,
      AUTH_USER_KEY,
    ]);

    console.log("AUTH DATA CLEARED");
  } catch (error) {
    console.error("CLEAR AUTH DATA ERROR:", error);
  }
}

// ========================================
// CLEAR AUTH SESSION (alias for profil.tsx)
// ========================================

export const clearAuthSession = clearAuthData;
