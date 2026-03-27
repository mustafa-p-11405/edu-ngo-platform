import { View, Text, Pressable, StyleSheet } from "react-native";
import { useAuth } from "../../ctx/auth";
export default function PendingScreen() {
    const { logout } = useAuth();
    return (<View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.circle}>
          <Text style={styles.emoji}>⏳</Text>
        </View>
        <Text style={styles.title}>Onay Bekleniyor</Text>
        <Text style={styles.desc}>
          Hesabınız başarıyla oluşturuldu namun henüz bir yönetici tarafından onaylanmadı.
          Onaylandıktan sonra tüm özelliklere erişebileceksiniz.
        </Text>
        
        <Pressable style={styles.button} onPress={logout}>
          <Text style={styles.buttonText}>Çıkış Yap</Text>
        </Pressable>
      </View>
    </View>);
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F9FAFB",
        justifyContent: "center",
        padding: 24,
    },
    card: {
        backgroundColor: "#FFFFFF",
        padding: 32,
        borderRadius: 24,
        alignItems: "center",
        boxShadow: "0 10px 15px rgba(0, 0, 0, 0.05)",
    },
    circle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "#FEF3C7",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 24,
    },
    emoji: {
        fontSize: 40,
    },
    title: {
        fontSize: 24,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 12,
    },
    desc: {
        fontSize: 16,
        color: "#4B5563",
        textAlign: "center",
        lineHeight: 24,
        marginBottom: 32,
    },
    button: {
        backgroundColor: "#F3F4F6",
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 12,
        width: "100%",
        alignItems: "center",
    },
    buttonText: {
        color: "#374151",
        fontSize: 16,
        fontWeight: "700",
    },
});
