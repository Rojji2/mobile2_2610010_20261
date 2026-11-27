
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";
import { UserData } from "../services/authService";

interface AuthContextValue {
    user: UserData | null;
    token: string | null;
    loading: boolean;
    setSession: (user: UserData, token: string) => Promise<void>;
    clearSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const USER_KEY = "user";
const TOKEN_KEY = "token";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<UserData | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadSession = async () => {
            try {
                const savedUser = await AsyncStorage.getItem(USER_KEY);
                const savedToken = await AsyncStorage.getItem(TOKEN_KEY);

                if (savedUser && savedToken) {
                    setUser(JSON.parse(savedUser));
                    setToken(savedToken);
                }
            } catch (error) {
                console.error("Gagal mengambil sesi:", error);
            } finally {
                setLoading(false);
            }
        };

        loadSession();
    }, []);

    const setSession = async (
        userData: UserData,
        authToken: string
    ) => {
        await AsyncStorage.multiSet([
            [USER_KEY, JSON.stringify(userData)],
            [TOKEN_KEY, authToken],
        ]);

        setUser(userData);
        setToken(authToken);
    };

    const clearSession = async () => {
        await AsyncStorage.multiRemove([USER_KEY, TOKEN_KEY]);
        setUser(null);
        setToken(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, token, loading, setSession, clearSession }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);

    if (!ctx) {
        throw new Error("useAuth harus dipanggil di dalam AuthProvider.");
    }

    return ctx;
}
