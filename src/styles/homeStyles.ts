import { StyleSheet } from "react-native";

export const homeStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    scrollContent: {
        paddingBottom: 24,
    },
    
    // Header
    header: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 24,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
    },
    badge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 6,
        backgroundColor: "#D1FAE5",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
        marginBottom: 12,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: "600",
        color: "#059669",
    },
    greeting: {
        fontSize: 24,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 4,
    },
    subGreeting: {
        fontSize: 14,
        color: "#64748B",
    },

    // Menu Grid
    menuGrid: {
        paddingHorizontal: 20,
        paddingTop: 20,
        gap: 12,
    },
    menuCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
    },
    menuIcon: {
        width: 54,
        height: 54,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    menuTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#0F172A",
        marginBottom: 2,
    },
    menuSubtitle: {
        fontSize: 13,
        color: "#64748B",
    },
});