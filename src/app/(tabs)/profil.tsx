import {
    clearAuthSession,
    getAuthSession,
    logoutApi,
    UserData,
} from "@/services/authService";
import { tabStyles } from "@/styles/tabStyles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function ProfilScreen() {
    const [user, setUser] = useState<UserData | null>(null);
    const [loadingLogout, setLoadingLogout] = useState(false);

    useEffect(() => {
        getAuthSession().then((session) => {
            if (session) setUser(session.user);
        });
    }, []);

    const handleLogout = async () => {
        Alert.alert(
            "Konfirmasi Logout",
            "Apakah Anda yakin ingin keluar dari akun?",
            [
                { text: "Batal", style: "cancel" },
                {
                    text: "Ya, Keluar",
                    style: "destructive",
                    onPress: async () => {
                        setLoadingLogout(true);
                        try {
                            const session = await getAuthSession();
                            if (session?.token) {
                                await logoutApi();
                            }
                            await clearAuthSession();
                            router.replace("/login");
                        } catch (error) {
                            console.error("LOGOUT ERROR:", error);
                            await clearAuthSession();
                            router.replace("/login");
                        } finally {
                            setLoadingLogout(false);
                        }
                    },
                },
            ]
        );
    };

    return (
        <ScrollView
            style={tabStyles.screenContainer}
            contentContainerStyle={tabStyles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
            {/* Card Profil */}
            <View style={tabStyles.card}>
                <View style={tabStyles.profileAvatar}>
                    <Ionicons name="person" size={32} color="#2563EB" />
                </View>
                <Text style={tabStyles.sectionTitle}>
                    {user?.name || "Memuat..."}
                </Text>
                <Text style={tabStyles.sectionSubtitle}>
                    {user?.email || "-"}
                </Text>
            </View>

            {/* Informasi Detail */}
            <View style={tabStyles.card}>
                <View style={tabStyles.infoRow}>
                    <Ionicons name="mail-outline" size={20} color="#64748B" />
                    <View style={tabStyles.infoContent}>
                        <Text style={tabStyles.infoLabel}>Email</Text>
                        <Text style={tabStyles.infoValue}>{user?.email || "-"}</Text>
                    </View>
                </View>

                <View style={tabStyles.divider} />

                <View style={tabStyles.infoRow}>
                    <Ionicons name="call-outline" size={20} color="#64748B" />
                    <View style={tabStyles.infoContent}>
                        <Text style={tabStyles.infoLabel}>Nomor HP</Text>
                        <Text style={tabStyles.infoValue}>
                            {user?.no_hp || "Belum diisi"}
                        </Text>
                    </View>
                </View>

                <View style={tabStyles.divider} />

                <View style={tabStyles.infoRow}>
                    <Ionicons name="key-outline" size={20} color="#64748B" />
                    <View style={tabStyles.infoContent}>
                        <Text style={tabStyles.infoLabel}>ID Pengguna</Text>
                        <Text style={tabStyles.infoValue}>#{user?.id || "-"}</Text>
                    </View>
                </View>
            </View>

            {/* Tombol Logout */}
            <TouchableOpacity
                style={tabStyles.logoutButton}
                activeOpacity={0.8}
                disabled={loadingLogout}
                onPress={handleLogout}
            >
                {loadingLogout ? (
                    <ActivityIndicator color="#DC2626" />
                ) : (
                    <>
                        <Ionicons name="log-out-outline" size={20} color="#DC2626" />
                        <Text style={tabStyles.logoutButtonText}>Keluar dari Akun</Text>
                    </>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
}