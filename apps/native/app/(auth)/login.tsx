import { View, Text, KeyboardAvoidingView, ScrollView } from "react-native";
import { useState } from "react";
import { Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../ctx/auth";
import { colors, typography, spacing, radii, shadows } from "../../constants/tokens";
import { Button } from "../../components/button";
import { FormInput } from "../../components/text-input";
import { Card } from "../../components/card";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError("Lütfen tüm alanları doldurun.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await login(email.trim(), password);
    } catch (e: any) {
      setError(e.message ?? "Giriş başarısız oldu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: spacing.xxl }}
          keyboardShouldPersistTaps="handled"
        >
        {/* Header */}
        <View style={{ alignItems: "center", marginBottom: 40, gap: spacing.lg }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              backgroundColor: colors.primary,
              justifyContent: "center",
              alignItems: "center",
              borderCurve: "continuous",
            }}
          >
            <Text style={{ color: colors.text.inverse, fontSize: 28, fontFamily: "Inter_800ExtraBold" }}>
              E
            </Text>
          </View>
          <View style={{ alignItems: "center", gap: spacing.xs }}>
            <Text style={{ ...typography.h1, color: colors.text.primary, fontSize: 32 }}>
              EduNGO
            </Text>
            <Text style={{ ...typography.bodyMedium, color: colors.text.secondary }}>
              Eğitim ve Etkinlik Platformu
            </Text>
          </View>
        </View>

        {/* Form */}
        <Card style={{ gap: spacing.xl }}>
          {error ? (
            <View
              style={{
                backgroundColor: colors.status.errorLight,
                padding: 14,
                borderRadius: radii.md,
                borderWidth: 1,
                borderColor: colors.status.errorBorder,
              }}
            >
              <Text
                selectable
                style={{ ...typography.bodyMedium, color: colors.status.error, textAlign: "center" }}
              >
                {error}
              </Text>
            </View>
          ) : null}

          <FormInput
            label="E-Posta"
            placeholder="ornek@edu-ngo.org"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />

          <FormInput
            label="Şifre"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="password"
          />

          <Button title="Giriş Yap" onPress={handleLogin} loading={loading} />

          <Link href="/(auth)/register" asChild>
            <Text style={{ ...typography.bodyMedium, color: colors.text.secondary, textAlign: "center" }}>
              Hesabınız yok mu?{" "}
              <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold" }}>Kayıt Ol</Text>
            </Text>
          </Link>
        </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
