import { View, Text, StyleSheet, Pressable } from "react-native";
import { useAuth } from "../../ctx/auth";
import { LogOut, User as UserIcon } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const insets = useSafeAreaInsets();
    return (<View style={[styles.container, { paddingTop: insets.top + 24 }]}>
      <Text style={styles.title}>Profil</Text>

      <View style={styles.card}>
        <View style={styles.avatar}>
          <UserIcon size={32} color="#4B5563"/>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{user?.role}</Text>
          </View>
        </View>
      </View>

      <Pressable style={styles.logoutButton} onPress={logout}>
        <LogOut size={20} color="#DC2626"/>
        <Text style={styles.logoutText}>Çıkış Yap</Text>
      </Pressable>
    </View>);
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 24,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 24,
        alignItems: "center",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
        gap: 16,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "#F3F4F6",
        justifyContent: "center",
        alignItems: "center",
    },
    info: {
        alignItems: "center",
        gap: 4,
    },
    name: {
        fontSize: 22,
        fontWeight: "700",
        color: "#111827",
    },
    email: {
        fontSize: 15,
        color: "#6B7280",
        marginBottom: 8,
    },
    roleBadge: {
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    roleText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#374151",
        textTransform: "capitalize",
    },
    logoutButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: "#FEF2F2",
        marginTop: 24,
        paddingVertical: 16,
        borderRadius: 16,
    },
    logoutText: {
        color: "#DC2626",
        fontSize: 16,
        fontWeight: "600",
    },
});
