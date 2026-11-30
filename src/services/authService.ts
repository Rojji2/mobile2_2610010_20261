
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_ENDPOINTS } from "../config/api";
import { File } from "expo-file-system";
import { Platform } from "react-native";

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

// ========================================
// NEW INTERFACES FOR MODUL 12
// ========================================

export interface UpdateProfilePayload {
  name: string;
  email: string;
  no_hp: string;
}

export interface UpdatePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export interface ProfileResponse {
  success: boolean;
  message?: string;
  user: UserData;
  foto_url?: string;
}

export interface BasicMessageResponse {
  success: boolean;
  message: string;
}

export interface PhotoUploadAsset {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
}

// ========================================
// 5. FETCH PROFILE API (Ambil Profil Terbaru dari Server Laravel)
// ========================================

export async function fetchProfileApi(token: string): Promise<ProfileResponse> {
  try {
    const response = await fetch(API_ENDPOINTS.PROFILE, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return await handleApiResponse<ProfileResponse>(response);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke server Laravel. Periksa koneksi Wi-Fi Anda."
      );
    }
    throw error;
  }
}

// ========================================
// 6. UPDATE PROFILE API (Perbarui Nama, Email, dan Nomor HP)
// ========================================

export async function updateProfileApi(
  token: string,
  payload: UpdateProfilePayload
): Promise<ProfileResponse> {
  try {
    const response = await fetch(API_ENDPOINTS.UPDATE_PROFILE, {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    return await handleApiResponse<ProfileResponse>(response);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Gagal menghubungi server saat menyimpan profil. Cek koneksi Wi-Fi."
      );
    }
    throw error;
  }
}

// ========================================
// 7. UPDATE PASSWORD API (Ganti Kata Sandi)
// ========================================

export async function updatePasswordApi(
  token: string,
  payload: UpdatePasswordPayload
): Promise<BasicMessageResponse> {
  try {
    const response = await fetch(API_ENDPOINTS.UPDATE_PASSWORD, {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    return await handleApiResponse<BasicMessageResponse>(response);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Gagal menghubungi server saat mengganti kata sandi. Cek koneksi Wi-Fi."
      );
    }
    throw error;
  }
}

// ========================================
// 8. UPLOAD PROFILE PHOTO API (Upload Foto Profil - FormData Multipart)
// ========================================

export async function uploadProfilePhotoApi(
  token: string,
  asset: PhotoUploadAsset
): Promise<ProfileResponse> {
  try {
    const formData = new FormData();
    
    // Tentukan ekstensi file berdasarkan MIME type
    const fallbackExt =
      asset.mimeType === "image/png"
        ? "png"
        : asset.mimeType === "image/webp"
        ? "webp"
        : "jpg";

    const fileName = asset.fileName || `profile_${Date.now()}.${fallbackExt}`;

    console.log("========== UPLOAD PHOTO DEBUG ==========");
    console.log("ENDPOINT:", API_ENDPOINTS.UPDATE_PHOTO);
    console.log("FILE URI:", asset.uri);
    console.log("FILE NAME:", fileName);
    console.log("MIME TYPE:", asset.mimeType);
    console.log("PLATFORM:", Platform.OS);

    // KUNCI PENTING: Gunakan expo-file-system untuk kompatibilitas penuh
    if (Platform.OS === "web") {
      // Untuk web, convert URI ke Blob
      const blobResponse = await fetch(asset.uri);
      const blob = await blobResponse.blob();
      formData.append("foto", blob, fileName);
    } else {
      // Untuk native (iOS/Android), gunakan File dari expo-file-system
      const file = new File(asset.uri);
      formData.append("foto", file);
    }

    console.log("FormData created, sending request...");

    // PENTING: Jangan set Content-Type header untuk multipart/form-data
    // Fetch API akan set otomatis dengan boundary yang benar
    const response = await fetch(API_ENDPOINTS.UPDATE_PHOTO, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    console.log("UPLOAD STATUS:", response.status);

    const data = await response.json();
    console.log("UPLOAD RESPONSE:", data);

    if (!response.ok) {
      if (data?.errors) {
        const firstError = Object.values(data.errors)
          .flat()
          .find((message) => typeof message === "string");

        throw new Error(
          (firstError as string) ||
            data.message ||
            `Upload gagal dengan status HTTP ${response.status}.`
        );
      }

      throw new Error(
        data?.message ||
          `Upload gagal dengan status HTTP ${response.status}.`
      );
    }

    console.log("UPLOAD SUCCESS!");
    return data as ProfileResponse;
  } catch (error) {
    console.error("UPLOAD ERROR:", error);

    if (error instanceof TypeError) {
      throw new Error(
        "Gagal mengunggah foto ke server. Pastikan server menyala (--host=0.0.0.0)."
      );
    }

    throw error;
  }
}

// ========================================
// 9. UPDATE STORED USER (Perbarui Data User Tersimpan di AsyncStorage Tanpa Menghapus Token)
// ========================================

export async function updateStoredUser(user: UserData): Promise<void> {
  await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}
