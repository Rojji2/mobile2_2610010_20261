import { fetchProfileApi, getAuthSession, updateStoredUser, UserData } from "@/services/authService";
import { homeStyles } from "@/styles/homeStyles";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";

type MenuItem = {
    id: string;
    title: string;
    subtitle: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
};

const MENU_ITEMS: MenuItem[] = [
    {
        id: "1",
        title: "Produk",
        subtitle: "Kelola data produk marketplace",
        icon: "cube-outline",
        color: "#2563EB",
    },
    {
        id: "2",
        title: "Transaksi",
        subtitle: "Riwayat transaksi penjualan",
        icon: "receipt-outline",
        color: "#7C3AED",
    },
    {
        id: "3",
        title: "Report",
        subtitle: "Laporan dan statistik",
        icon: "stats-chart-outline",
        color: "#059669",
    },
    {
        id: "4",
        title: "Profil",
        subtitle: "Informasi akun pengguna",
        icon: "person-outline",
        color: "#DC2626",
    },
    {
        id: "5",
        title: "Pengaturan",
        subtitle: "Konfigurasi aplikasi",
        icon: "settings-outline",
        color: "#64748B",
    },
];

export default function HomeScreen() {
    const [user, setUser] = useState<UserData | null>(null);

    useFocusEffect(
        useCallback(() => {
            let active = true;
            getAuthSession().then(async (session) => {
                if (!session || !active) return;
                setUser(session.user);

                // Sinkronisasi diam-diam dengan data terbaru di server Laravel
                try {
                    const fresh = await fetchProfileApi(session.token);
                    if (active && fresh.user) {
                        setUser(fresh.user);
                        await updateStoredUser(fresh.user);
                    }
                } catch {
                    // Jika offline sementara, tetap tampilkan cache AsyncStorage
                }
            });

            return () => {
                active = false;
            };
        }, [])
    );

    const handleMenuPress = (item: MenuItem) => {
        Alert.alert(item.title, `Navigasi ke ${item.title} belum diimplementasikan.`);
    };

    return (
        <ScrollView
            style={homeStyles.container}
            contentContainerStyle={homeStyles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
            {/* Header Sambutan */}
            <View style={homeStyles.header}>
                <View style={homeStyles.badge}>
                    <Ionicons name="checkmark-circle" size={14} color="#059669" />
                    <Text style={homeStyles.badgeText}>Terhubung ke Laravel</Text>
                </View>
                <Text style={homeStyles.greeting}>
                    Halo, {user?.name || "Pengguna"}!
                </Text>
                <Text style={homeStyles.subGreeting}>
                    {user?.email || "Selamat datang di Marketplace"}
                </Text>
            </View>

            {/* Menu Marketplace */}
            <View style={homeStyles.menuGrid}>
                {MENU_ITEMS.map((item) => (
                    <TouchableOpacity
                        key={item.id}
                        style={homeStyles.menuCard}
                        activeOpacity={0.7}
                        onPress={() => handleMenuPress(item)}
                    >
                        <View style={[homeStyles.menuIcon, { backgroundColor: item.color + "15" }]}>
                            <Ionicons name={item.icon} size={28} color={item.color} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={homeStyles.menuTitle}>{item.title}</Text>
                            <Text style={homeStyles.menuSubtitle}>{item.subtitle}</Text>
                        </View>
                    </TouchableOpacity>
                ))}
            </View>
        </ScrollView>
    );
}