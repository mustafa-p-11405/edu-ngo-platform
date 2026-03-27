import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiClient } from "../../lib/api";
import { useAuth } from "../../ctx/auth";
import type { ApiResponse } from "shared";
export default function HomeScreen() {
    const { user } = useAuth();
    const insets = useSafeAreaInsets();
    const { data: announcements, isLoading } = useQuery({
        queryKey: ["announcements"],
        queryFn: () => apiClient.get<ApiResponse<any[]>>("/announcements"),
    });
    return (<ScrollView style={styles.container} contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }
        ]}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Merhaba, {user?.firstName} 👋</Text>
        <Text style={styles.date}>{new Date().toLocaleDateString("tr-TR", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</Text>
      </View>

      <Text style={styles.sectionTitle}>Duyurular</Text>
      
      {isLoading ? (<ActivityIndicator style={{ marginTop: 24 }} color="#2563EB"/>) : announcements?.data?.length === 0 ? (<View style={styles.emptyCard}>
          <Text style={styles.emptyText}>Henüz duyuru bulunmuyor.</Text>
        </View>) : (<View style={styles.list}>
          {announcements?.data?.map((announcement) => (<View key={announcement.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={[styles.badge, announcement.type === 'urgent' && styles.badgeUrgent]}>
                  <Text style={[styles.badgeText, announcement.type === 'urgent' && styles.badgeTextUrgent]}>
                    {announcement.type === 'urgent' ? "Acil" : announcement.type === 'general' ? "Genel" : "Grup"}
                  </Text>
                </View>
                <Text style={styles.cardDate}>
                  {new Date(announcement.createdAt).toLocaleDateString("tr-TR")}
                </Text>
              </View>
              <Text style={styles.cardTitle}>{announcement.title}</Text>
              <Text style={styles.cardBody}>{announcement.body}</Text>
            </View>))}
        </View>)}
    </ScrollView>);
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F3F4F6",
    },
    content: {
        paddingHorizontal: 16,
        gap: 24,
    },
    header: {
        gap: 4,
    },
    greeting: {
        fontSize: 28,
        fontWeight: "800",
        color: "#111827",
        letterSpacing: -0.5,
    },
    date: {
        fontSize: 15,
        color: "#6B7280",
        fontWeight: "500",
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#111827",
    },
    list: {
        gap: 16,
    },
    emptyCard: {
        backgroundColor: "#FFFFFF",
        padding: 24,
        borderRadius: 16,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderStyle: "dashed",
    },
    emptyText: {
        color: "#6B7280",
        fontSize: 15,
    },
    card: {
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 16,
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
        gap: 12,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    badge: {
        backgroundColor: "#EFF6FF",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeUrgent: {
        backgroundColor: "#FEF2F2",
    },
    badgeText: {
        color: "#2563EB",
        fontSize: 12,
        fontWeight: "600",
    },
    badgeTextUrgent: {
        color: "#DC2626",
    },
    cardDate: {
        color: "#9CA3AF",
        fontSize: 13,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
    },
    cardBody: {
        fontSize: 15,
        color: "#4B5563",
        lineHeight: 22,
    },
});
