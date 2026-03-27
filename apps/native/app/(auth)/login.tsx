import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { useState } from "react";
import { useAuth } from "../../ctx/auth";
export default function LoginScreen() {
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const handleLogin = async () => {
        if (!email || !password) {
            setError("Lütfen tüm alanları doldurun.");
            return;
        }
        try {
            setLoading(true);
            setError("");
            await login({ email, password });
        }
        catch (e: any) {
            setError(e.message || "Giriş başarısız.");
        }
        finally {
            setLoading(false);
        }
    };
    return (<View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>EduNGO</Text>
        <Text style={styles.subtitle}>Eğitim ve Etkinlik Platformu</Text>
      </View>

      <View style={styles.form}>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>E-Posta</Text>
          <TextInput style={styles.input} placeholder="ornek@edu-ngo.org" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"/>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Şifre</Text>
          <TextInput style={styles.input} placeholder="******" value={password} onChangeText={setPassword} secureTextEntry/>
        </View>

        <Pressable style={[styles.button, loading && styles.buttonDisabled]} onPress={handleLogin} disabled={loading}>
          {loading ? (<ActivityIndicator color="#fff"/>) : (<Text style={styles.buttonText}>Giriş Yap</Text>)}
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
    header: {
        alignItems: "center",
        marginBottom: 48,
    },
    title: {
        fontSize: 36,
        fontWeight: "900",
        color: "#111827",
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: 16,
        color: "#6B7280",
        marginTop: 8,
    },
    form: {
        backgroundColor: "#FFFFFF",
        padding: 24,
        borderRadius: 24,
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05), 0 10px 15px rgba(0, 0, 0, 0.02)",
        gap: 20,
    },
    errorText: {
        color: "#EF4444",
        backgroundColor: "#FEF2F2",
        padding: 12,
        borderRadius: 8,
        overflow: "hidden",
        fontSize: 14,
        fontWeight: "500",
        textAlign: "center",
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#374151",
        marginLeft: 4,
    },
    input: {
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 12,
        fontSize: 16,
        color: "#111827",
    },
    button: {
        backgroundColor: "#2563EB",
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 8,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
});
